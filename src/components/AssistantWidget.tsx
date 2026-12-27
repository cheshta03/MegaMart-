import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type { ChatMessage, ChatProductSuggestion, Product } from '../types.ts';
import { formatCurrency } from '../data/catalog.ts';
import { ProductMedia } from './ProductMedia.tsx';
import { BrandMark } from './BrandLogo.tsx';

interface AssistantWidgetProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  products: Product[];
  contextProduct: Product | null;
  onClearContextProduct: () => void;
  onViewProduct: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onTrackOrder: (orderNumber: string) => void;
}

const STARTER_PROMPTS = [
  'Best laptop & tablet for work',
  'Maker kit with ESP32 & sensors',
  'Bluetooth keeps disconnecting',
  'Smart home gear under ₹15,000',
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content:
      'Hello — I can help you compare MegaMart gadgets, find hardware for your setup, troubleshoot pairing or charging issues, and point you to live order tracking.',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function AssistantWidget({
  open,
  onToggle,
  products,
  contextProduct,
  onClearContextProduct,
  onViewProduct,
  onAddToBag,
  onTrackOrder,
}: AssistantWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, messages.length, loading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggle(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onToggle]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content })),
          catalog: products.map((p) => ({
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
          })),
          activeProductId: contextProduct?.id,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Assistant could not answer right now.');
      }

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        suggestedProducts: (data.suggestedProducts || []) as ChatProductSuggestion[],
        suggestedAction: data.suggestedAction,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage()]);
    setError('');
    onClearContextProduct();
  };

  const handleAddSuggested = (suggestion: ChatProductSuggestion) => {
    const match = products.find((p) => p.id === suggestion.id);
    if (match && match.stock > 0) {
      onAddToBag(match);
    }
  };

  return (
    <>
      {/* Floating launcher button (clean monochrome, respects mobile sticky cap) */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open MegaMart AI shopping assistant"
          className="fixed right-5 bottom-5 z-40 inline-flex h-11 items-center gap-2 rounded-full bg-zinc-900 px-4 text-xs font-medium text-white shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="whitespace-nowrap">Ask MegaMart</span>
        </button>
      )}

      {/* Slide-up minimalist chat drawer */}
      {open && (
        <section
          aria-label="MegaMart AI shopping assistant"
          className="fixed right-4 bottom-4 z-50 flex h-[560px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111114] sm:right-5 sm:bottom-5"
        >
          {/* Header */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-6 w-6" />
              <div>
                <h2 className="font-display text-sm font-semibold leading-tight text-zinc-950 dark:text-zinc-50">
                  MegaMart Assistant
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Product guidance & troubleshooting
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close assistant"
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Active product context strip */}
          {contextProduct && (
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 bg-[#F7F7F5] px-4 py-2 text-xs dark:border-zinc-800/80 dark:bg-[#17171B]">
              <span className="truncate text-zinc-600 dark:text-zinc-300">
                Viewing <strong className="font-medium text-zinc-950 dark:text-zinc-50">{contextProduct.name}</strong>
              </span>
              <button
                type="button"
                onClick={onClearContextProduct}
                aria-label="Clear product context"
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Message stream */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border border-zinc-200/80 bg-[#F7F7F5] text-zinc-800 dark:border-zinc-800 dark:bg-[#17171B] dark:text-zinc-200'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Inline product suggestions */}
                {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    {msg.suggestedProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center gap-3 border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-[#151519]"
                      >
                        <div className="h-12 w-14 shrink-0 overflow-hidden bg-[#F1F1EF] dark:bg-[#1D1D22]">
                          <ProductMedia
                            src={prod.imageUrl}
                            alt={prod.name}
                            category={prod.category}
                            name={prod.name}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                            {prod.name}
                          </p>
                          <p className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                            {formatCurrency(prod.priceCents)} · {prod.stock > 0 ? `${prod.stock} left` : 'Out of stock'}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onViewProduct(prod.id)}
                            className="px-2 py-1 text-[11px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            disabled={prod.stock <= 0}
                            onClick={() => handleAddSuggested(prod)}
                            className="bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Order tracking deep link */}
                {msg.suggestedAction?.type === 'track_order' && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggle(false);
                      onTrackOrder(msg.suggestedAction!.orderNumber);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-[#17171B] dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {msg.suggestedAction.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                <span className="mt-1 px-0.5 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {/* Quick-start prompts shown before first user message */}
            {messages.length === 1 && !loading && (
              <div className="space-y-1.5 pt-2">
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="border border-zinc-200 bg-white px-2.5 py-1.5 text-left text-xs text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#151519] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="flex items-start">
                <div className="border border-zinc-200/80 bg-[#F7F7F5] px-3.5 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-[#17171B] dark:text-zinc-400">
                  Searching catalog & support guides...
                </div>
              </div>
            )}

            {error && (
              <div className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {error}
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex shrink-0 items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about specs, recommendations, or help..."
              className="h-9 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 text-xs text-zinc-950 outline-none placeholder:text-zinc-400 focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
