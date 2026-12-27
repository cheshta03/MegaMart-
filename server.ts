import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import {
  STARTER_CATALOG,
  TROUBLESHOOTING_GUIDES,
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
  EXPRESS_SHIPPING_CENTS,
  TAX_RATE,
} from './src/data/catalog.ts';
import type { ChatProductSuggestion, Product } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Cryptographic signing key for HMAC-SHA256 payment intents & receipts
const PAYMENT_SIGNING_SECRET =
  process.env.PAYMENT_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '256kb' }));

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

// Lightweight in-memory rate limiter per IP
interface RateRecord {
  count: number;
  resetAt: number;
}
const rateBuckets = new Map<string, RateRecord>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.path}:${req.ip || 'unknown'}`;
    const now = Date.now();
    const record = rateBuckets.get(key);
    if (!record || record.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (record.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    record.count += 1;
    next();
  };
}

// Payment intent & idempotency stores (bounded in-memory ledger)
interface StoredIntent {
  intentId: string;
  orderNumber: string;
  idempotencyKey: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  shippingMethod: 'Standard' | 'Express';
  paymentMethod: 'Card' | 'UPI' | 'Cash on Delivery';
  expiresAtMs: number;
  confirmedReceipt?: {
    receiptId: string;
    authCode: string;
    receiptSignature: string;
    paymentStatus: 'Paid' | 'Authorized' | 'Pending COD';
    paymentSummary: string;
    verifiedAt: string;
    amountCents: number;
  };
}

const paymentIntents = new Map<string, StoredIntent>();
const idempotencyReceipts = new Map<string, StoredIntent['confirmedReceipt']>();

function hmacSign(payload: string): string {
  return crypto.createHmac('sha256', PAYMENT_SIGNING_SECRET).update(payload).digest('hex');
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || !/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b)) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function generateOrderNumber(): string {
  const bytes = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `KVA-${bytes}`;
}

function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Payment Intent Schemas
const createIntentSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(128),
        quantity: z.number().int().min(1).max(20),
        // Optional fallback unit price only for custom seller-created SKUs not in starter snapshot
        unitPriceCents: z.number().int().min(100).max(50000000).optional(),
      }),
    )
    .min(1)
    .max(20),
  shippingMethod: z.enum(['Standard', 'Express']),
  paymentMethod: z.enum(['Card', 'UPI', 'Cash on Delivery']),
  idempotencyKey: z.string().min(8).max(80).optional(),
});

const confirmPaymentSchema = z.object({
  intentId: z.string().min(6).max(80),
  signature: z.string().length(64),
  orderNumber: z.string().regex(/^KVA-[A-Z0-9]{6,12}$/),
  idempotencyKey: z.string().min(8).max(80),
  paymentMethod: z.enum(['Card', 'UPI', 'Cash on Delivery']),
  cardToken: z
    .object({
      tokenId: z.string().regex(/^tok_kva_[a-f0-9]{16}$/),
      brand: z.enum(['Visa', 'Mastercard', 'Amex', 'Discover', 'Card']),
      last4: z.string().regex(/^\d{4}$/),
      expMonth: z.string().regex(/^\d{2}$/),
      expYear: z.string().regex(/^\d{4}$/),
      cardholderName: z.string().min(2).max(80),
    })
    .optional(),
  upiId: z
    .string()
    .regex(/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/)
    .optional(),
});

// POST /api/payments/create-intent
app.post('/api/payments/create-intent', createRateLimiter(20, 60_000), (req: Request, res: Response) => {
  const parsed = createIntentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid checkout payload. Please verify your cart items.' });
    return;
  }

  const catalogById = new Map(STARTER_CATALOG.map((p) => [p.id, p]));
  let subtotalCents = 0;

  for (const item of parsed.data.items) {
    const known = catalogById.get(item.productId);
    // Authoritative server-side pricing for known catalog items prevents client price tampering
    const unitPrice = known ? known.priceCents : item.unitPriceCents;
    if (!unitPrice || unitPrice <= 0) {
      res.status(400).json({ error: `Product ${item.productId} could not be priced.` });
      return;
    }
    subtotalCents += unitPrice * item.quantity;
  }

  const shippingCents =
    parsed.data.shippingMethod === 'Express'
      ? EXPRESS_SHIPPING_CENTS
      : subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
        ? 0
        : STANDARD_SHIPPING_CENTS;

  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;

  const intentId = generateId('pi');
  const orderNumber = generateOrderNumber();
  const idempotencyKey = parsed.data.idempotencyKey || generateId('idem');
  const expiresAtMs = Date.now() + 15 * 60 * 1000;

  const canonical = `${intentId}|${orderNumber}|${totalCents}|${parsed.data.paymentMethod}|${expiresAtMs}`;
  const signature = hmacSign(canonical);

  const stored: StoredIntent = {
    intentId,
    orderNumber,
    idempotencyKey,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents,
    shippingMethod: parsed.data.shippingMethod,
    paymentMethod: parsed.data.paymentMethod,
    expiresAtMs,
  };

  // Prune old intents if map grows large
  if (paymentIntents.size > 500) {
    const firstKey = paymentIntents.keys().next().value;
    if (firstKey) paymentIntents.delete(firstKey);
  }
  paymentIntents.set(intentId, stored);

  res.json({
    intentId,
    signature,
    orderNumber,
    idempotencyKey,
    expiresAt: new Date(expiresAtMs).toISOString(),
    currency: 'INR',
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents,
  });
});

// POST /api/payments/confirm
app.post('/api/payments/confirm', createRateLimiter(15, 60_000), (req: Request, res: Response) => {
  const parsed = confirmPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Payment details could not be validated. Please check your input.' });
    return;
  }

  const { intentId, signature, orderNumber, idempotencyKey, paymentMethod, cardToken, upiId } =
    parsed.data;

  // Replay protection: return previously confirmed receipt for identical idempotency key
  const existingReceipt = idempotencyReceipts.get(idempotencyKey);
  if (existingReceipt) {
    res.json(existingReceipt);
    return;
  }

  const intent = paymentIntents.get(intentId);
  if (!intent) {
    res.status(404).json({ error: 'Payment session expired or not found. Please retry checkout.' });
    return;
  }

  if (Date.now() > intent.expiresAtMs) {
    paymentIntents.delete(intentId);
    res.status(410).json({ error: 'Payment session expired for security. Please start checkout again.' });
    return;
  }

  if (intent.orderNumber !== orderNumber || intent.paymentMethod !== paymentMethod) {
    res.status(400).json({ error: 'Payment session parameters do not match.' });
    return;
  }

  const expectedSig = hmacSign(
    `${intent.intentId}|${intent.orderNumber}|${intent.totalCents}|${intent.paymentMethod}|${intent.expiresAtMs}`,
  );
  if (!timingSafeEqualHex(expectedSig, signature)) {
    res.status(403).json({ error: 'Payment integrity verification failed.' });
    return;
  }

  let paymentSummary = '';
  let paymentStatus: 'Paid' | 'Authorized' | 'Pending COD' = 'Paid';

  if (paymentMethod === 'Card') {
    if (!cardToken) {
      res.status(400).json({ error: 'Tokenized card credentials are required.' });
      return;
    }
    paymentSummary = `${cardToken.brand} •••• ${cardToken.last4}`;
    paymentStatus = 'Paid';
  } else if (paymentMethod === 'UPI') {
    if (!upiId) {
      res.status(400).json({ error: 'A valid UPI ID is required.' });
      return;
    }
    const [handle, provider] = upiId.split('@');
    const masked = handle.length > 2 ? `${handle.slice(0, 2)}***@${provider}` : `***@${provider}`;
    paymentSummary = `UPI · ${masked}`;
    paymentStatus = 'Authorized';
  } else {
    paymentSummary = 'Cash on Delivery';
    paymentStatus = 'Pending COD';
  }

  const verifiedAt = new Date().toISOString();
  const receiptId = generateId('rcpt');
  const authCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  const receiptSignature = hmacSign(
    `${receiptId}|${orderNumber}|${intent.totalCents}|${paymentStatus}|${verifiedAt}`,
  );

  const receipt = {
    receiptId,
    authCode,
    receiptSignature,
    paymentStatus,
    paymentSummary,
    verifiedAt,
    amountCents: intent.totalCents,
  };

  intent.confirmedReceipt = receipt;
  idempotencyReceipts.set(idempotencyKey, receipt);
  if (idempotencyReceipts.size > 500) {
    const firstKey = idempotencyReceipts.keys().next().value;
    if (firstKey) idempotencyReceipts.delete(firstKey);
  }

  res.json(receipt);
});

// --- AI Shopping Assistant Endpoint (Gemini Interactions API + Function Calling) ---
const chatRequestSchema = z.object({
  message: z.string().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1500),
      }),
    )
    .max(16)
    .optional(),
  catalog: z
    .array(
      z.object({
        id: z.string().max(128),
        name: z.string().max(120),
        category: z.enum(['Computing', 'Audio & Wearables', 'Imaging', 'Maker', 'Smart Home', 'Power']),
        priceCents: z.number().int().min(0).max(50000000),
        stock: z.number().int().min(0).max(100000),
        finish: z.string().max(60),
        description: z.string().max(800),
        highlights: z.array(z.string().max(140)).max(6),
        warrantyMonths: z.number().int().min(0).max(120),
        imageUrl: z.string().max(300),
      }),
    )
    .max(60)
    .optional(),
  activeProductId: z.string().max(128).optional(),
});

const ASSISTANT_TOOLS = [
  {
    type: 'function' as const,
    name: 'search_catalog',
    description:
      'Search MegaMart electronic gadgets by keyword, category, or maximum budget in Indian Rupees (INR) to recommend matching products.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Keyword such as laptop, phone, tablet, earbuds, drone, esp32, raspberry pi, solar, multimeter, bulb, lock, vacuum, projector.',
        },
        category: {
          type: 'string',
          description: 'Optional category filter: Computing, Audio & Wearables, Imaging, Maker, Smart Home, or Power.',
        },
        maxPriceInr: {
          type: 'number',
          description: 'Optional maximum budget in Indian Rupees (INR).',
        },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'get_product_details',
    description: 'Fetch full specifications, finish, stock availability, and warranty for a specific MegaMart gadget.',
    parameters: {
      type: 'object',
      properties: {
        productIdOrName: {
          type: 'string',
          description: 'Product ID or name (e.g., MegaMart Studio H1, Field 75 Keyboard, Core 140W).',
        },
      },
      required: ['productIdOrName'],
    },
  },
  {
    type: 'function' as const,
    name: 'get_troubleshooting_guide',
    description:
      'Retrieve step-by-step hardware troubleshooting instructions for pairing, charging/battery, ANC, keyboard lag, or smartwatch sensor issues.',
    parameters: {
      type: 'object',
      properties: {
        issue: {
          type: 'string',
          description: 'Description of the technical issue the customer is experiencing.',
        },
      },
      required: ['issue'],
    },
  },
  {
    type: 'function' as const,
    name: 'prepare_order_tracking_lookup',
    description:
      'Prepare a direct one-click link to MegaMart live order tracking when a shopper provides an order number like KVA-XXXX.',
    parameters: {
      type: 'object',
      properties: {
        orderNumber: {
          type: 'string',
          description: 'Order number in format KVA- followed by letters or digits.',
        },
      },
      required: ['orderNumber'],
    },
  },
];

function toSuggestion(p: {
  id: string;
  name: string;
  category: Product['category'];
  priceCents: number;
  finish: string;
  stock: number;
  imageUrl: string;
}): ChatProductSuggestion {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    priceCents: p.priceCents,
    finish: p.finish,
    stock: p.stock,
    imageUrl: p.imageUrl,
  };
}

app.post('/api/assistant/chat', createRateLimiter(25, 60_000), async (req: Request, res: Response) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please send a valid message (under 1,200 characters).' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Assistant service is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const catalog = parsed.data.catalog?.length
    ? parsed.data.catalog
    : STARTER_CATALOG.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        priceCents: p.priceCents,
        stock: p.stock,
        finish: p.finish,
        description: p.description,
        highlights: p.highlights,
        warrantyMonths: p.warrantyMonths,
        imageUrl: p.imageUrl,
      }));

  const activeProduct = parsed.data.activeProductId
    ? catalog.find((p) => p.id === parsed.data.activeProductId)
    : undefined;

  const systemInstruction = [
    'You are MegaMart Support, the calm, knowledgeable shopping and hardware specialist for MegaMart — a minimalist electronic gadgets store.',
    'Keep responses concise, clear, practical, and free of hype or exclamation spam.',
    'Always use the provided tools when recommending products, checking stock/specs, solving technical issues, or preparing an order tracking lookup.',
    'If a customer asks to troubleshoot a device, give clear numbered steps in plain prose.',
    'When recommending products, mention their exact name, MRP in Indian Rupees (₹, formatted like ₹14,990), and why they fit the user need.',
    'For payments, confirm that MegaMart uses tokenized checkout (raw card numbers are never stored on our servers), supports Card, UPI, and Cash on Delivery, applies 18% GST, and offers free standard shipping over ₹4,999.',
    'Never invent products or policies outside the store catalog and tool results.',
    activeProduct
      ? `The customer is currently viewing: ${activeProduct.name} (${activeProduct.category}, ₹${Math.round(activeProduct.priceCents / 100).toLocaleString('en-IN')}, ${activeProduct.stock} in stock).`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const priorHistory = parsed.data.history || [];
  const transcriptBlocks = [
    ...priorHistory.map((m) => ({
      type: (m.role === 'user' ? 'user_input' : 'model_output') as 'user_input' | 'model_output',
      content: [{ type: 'text' as const, text: m.content }],
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: parsed.data.message }],
    },
  ];

  const suggestedProductsMap = new Map<string, ChatProductSuggestion>();
  let suggestedAction: { type: 'track_order'; orderNumber: string; label: string } | undefined;

  const executeTool = (name: string, args: Record<string, unknown>) => {
    if (name === 'search_catalog') {
      const q = String(args.query || '').toLowerCase();
      const cat = args.category ? String(args.category).toLowerCase() : '';
      const maxPriceInr = typeof args.maxPriceInr === 'number' ? args.maxPriceInr : Infinity;
      const matches = catalog.filter((item) => {
        const priceOk = item.priceCents <= maxPriceInr * 100;
        const catOk = !cat || item.category.toLowerCase() === cat;
        const haystack = `${item.name} ${item.category} ${item.description} ${item.finish} ${item.highlights.join(' ')}`.toLowerCase();
        const terms = q.split(/\s+/).filter(Boolean);
        const queryOk = terms.length === 0 || terms.some((t) => haystack.includes(t));
        return priceOk && catOk && queryOk;
      });
      const finalMatches = (matches.length > 0 ? matches : catalog.filter((p) => p.priceCents <= maxPriceInr * 100)).slice(0, 4);
      for (const item of finalMatches) {
        suggestedProductsMap.set(item.id, toSuggestion(item));
      }
      return {
        count: finalMatches.length,
        products: finalMatches.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          priceInr: Math.round(p.priceCents / 100),
          stock: p.stock,
          finish: p.finish,
          summary: p.description,
          highlights: p.highlights,
        })),
      };
    }

    if (name === 'get_product_details') {
      const lookup = String(args.productIdOrName || '').toLowerCase();
      const match = catalog.find(
        (p) => p.id.toLowerCase() === lookup || p.name.toLowerCase().includes(lookup) || lookup.includes(p.id.toLowerCase()),
      );
      if (!match) {
        return { found: false, message: 'No matching product found in catalog.' };
      }
      suggestedProductsMap.set(match.id, toSuggestion(match));
      return {
        found: true,
        id: match.id,
        name: match.name,
        category: match.category,
        priceInr: Math.round(match.priceCents / 100),
        stock: match.stock,
        finish: match.finish,
        description: match.description,
        highlights: match.highlights,
        warrantyMonths: match.warrantyMonths,
      };
    }

    if (name === 'get_troubleshooting_guide') {
      const issue = String(args.issue || '').toLowerCase();
      const matched = TROUBLESHOOTING_GUIDES.filter((g) =>
        g.keywords.some((kw) => issue.includes(kw)),
      );
      const selected = matched.length > 0 ? matched : TROUBLESHOOTING_GUIDES.slice(0, 2);
      return {
        guides: selected.map((g) => ({
          topic: g.topic,
          appliesTo: g.appliesTo,
          steps: g.steps,
          warrantyNote: g.warrantyNote,
        })),
      };
    }

    if (name === 'prepare_order_tracking_lookup') {
      const raw = String(args.orderNumber || '').toUpperCase().trim();
      const clean = raw.replace(/[^A-Z0-9-]/g, '');
      if (/^KVA-[A-Z0-9]{4,12}$/.test(clean)) {
        suggestedAction = {
          type: 'track_order',
          orderNumber: clean,
          label: `Open Tracking for ${clean}`,
        };
        return { valid: true, orderNumber: clean, nextStep: 'Customer can click Open Tracking to view live shipment status.' };
      }
      return { valid: false, message: 'Order numbers follow the format KVA-XXXXXXXX.' };
    }

    return { error: `Unknown tool: ${name}` };
  };

  try {
    const turn1 = await ai.interactions.create({
      model: 'gemini-helium',
      input: transcriptBlocks,
      system_instruction: systemInstruction,
      tools: ASSISTANT_TOOLS,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const functionCalls = (turn1.steps ?? []).filter(
      (step): step is Extract<typeof step, { type: 'function_call' }> => step.type === 'function_call',
    );

    let finalText = turn1.output_text || '';

    if (functionCalls.length > 0) {
      const resultSteps = functionCalls.map((call) => {
        const args = (call.arguments ?? {}) as Record<string, unknown>;
        const output = executeTool(call.name, args);
        return {
          type: 'function_result' as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify(output),
        };
      });

      const turn2 = await ai.interactions.create({
        model: 'gemini-helium',
        input: [...transcriptBlocks, ...(turn1.steps ?? []), ...resultSteps],
        system_instruction: systemInstruction,
        tools: ASSISTANT_TOOLS,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      finalText = turn2.output_text || finalText;
    }

    if (!finalText.trim()) {
      finalText = 'I checked our catalog and support guides — could you share a bit more detail about what you are looking for?';
    }

    res.json({
      reply: finalText.trim(),
      suggestedProducts: Array.from(suggestedProductsMap.values()).slice(0, 3),
      suggestedAction,
    });
  } catch (err) {
    console.error('Assistant API Error:', err);
    const msg = err instanceof Error ? err.message : 'Assistant request failed.';
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
      res.status(502).json({
        error: 'Assistant could not authenticate with the AI service. Please verify GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      res.status(429).json({
        error: 'Assistant is temporarily busy. Please try again in a few moments.',
      });
      return;
    }
    res.status(502).json({ error: 'Assistant could not respond right now. Please try again.' });
  }
});

// Mount Vite in dev or serve static bundle in production
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MegaMart server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
