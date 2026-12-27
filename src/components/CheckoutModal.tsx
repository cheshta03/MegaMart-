import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  PaymentConfirmationResponse,
  PaymentIntentResponse,
  PaymentMethod,
  ShippingMethod,
} from '../types.ts';
import {
  EXPRESS_SHIPPING_CENTS,
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
  TAX_RATE,
  formatCurrencyPrecise,
} from '../data/catalog.ts';
import {
  db,
  handleFirestoreError,
  OperationType,
  parseFriendlyError,
} from '../lib/firebase.ts';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  sanitizeText,
  tokenizeCardLocally,
  validateExpiry,
  validateLuhn,
  validateUpiId,
} from '../lib/security.ts';

interface CheckoutModalProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  onClose: () => void;
  onSignIn: () => Promise<User | null>;
  onOrderComplete: (orderNumber: string) => void;
  onTrackOrder: (orderNumber: string) => void;
  catalogExistsInFirestore: boolean;
}

type CheckoutStep = 'shipping' | 'payment' | 'confirmation';

export function CheckoutModal({
  open,
  items,
  user,
  onClose,
  onSignIn,
  onOrderComplete,
  onTrackOrder,
  catalogExistsInFirestore,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingPostalCode, setShippingPostalCode] = useState('');
  const [shippingCountry, setShippingCountry] = useState('India');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('Standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');

  // Card inputs live strictly in component memory and are tokenized locally before payment confirm
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  const [intent, setIntent] = useState<PaymentIntentResponse | null>(null);
  const [receipt, setReceipt] = useState<PaymentConfirmationResponse | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');
  const [confirmedDelivery, setConfirmedDelivery] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setStep('shipping');
      setError('');
      setIntent(null);
      setReceipt(null);
      setConfirmedOrderNumber('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setUpiId('');
      if (user) {
        if (!customerName && user.displayName) setCustomerName(user.displayName);
        if (!customerEmail && user.email) setCustomerEmail(user.email);
        if (!cardholderName && user.displayName) setCardholderName(user.displayName);
      }
    }
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  const subtotalCents = items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const shippingCents =
    shippingMethod === 'Express'
      ? EXPRESS_SHIPPING_CENTS
      : subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
        ? 0
        : STANDARD_SHIPPING_CENTS;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;

  const activeTotalCents = intent ? intent.totalCents : totalCents;
  const detectedBrand = detectCardBrand(cardNumber);

  const createServerIntent = async (method: PaymentMethod) => {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            unitPriceCents: i.unitPriceCents,
          })),
          shippingMethod,
          paymentMethod: method,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not initialize secure payment session.');
      }
      setIntent(data as PaymentIntentResponse);
      setStep('payment');
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleShippingContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setError('Please enter a valid email address for your receipt.');
      return;
    }
    if (shippingAddress.trim().length < 5 || shippingCity.trim().length < 2 || shippingPostalCode.trim().length < 2) {
      setError('Please complete your shipping street address, city, and postal code.');
      return;
    }
    await createServerIntent(paymentMethod);
  };

  const handlePaymentMethodSwitch = async (nextMethod: PaymentMethod) => {
    setPaymentMethod(nextMethod);
    setError('');
    if (step === 'payment') {
      await createServerIntent(nextMethod);
    }
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    let currentUser = user;
    if (!currentUser) {
      setLoading(true);
      try {
        currentUser = await onSignIn();
      } catch (err) {
        setError(parseFriendlyError(err));
        setLoading(false);
        return;
      }
      setLoading(false);
      if (!currentUser) {
        setError('Please sign in with Google to bind this order securely to your account.');
        return;
      }
    }

    if (!intent) {
      setError('Payment session expired. Please return to shipping and try again.');
      return;
    }

    // Validate payment fields locally (never transmitting raw PAN or CVV)
    let cardToken = undefined;
    if (paymentMethod === 'Card') {
      if (cardholderName.trim().length < 2) {
        setError('Please enter the name on your card.');
        return;
      }
      if (!validateLuhn(cardNumber)) {
        setError('Please enter a valid card number.');
        return;
      }
      const exp = validateExpiry(cardExpiry);
      if (!exp.valid) {
        setError('Please enter a valid future expiry date (MM/YY).');
        return;
      }
      const cvvDigits = cardCvv.replace(/\D/g, '');
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        setError('Please enter a 3- or 4-digit security code.');
        return;
      }
      cardToken = tokenizeCardLocally({
        cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
        cardholderName,
      });
    } else if (paymentMethod === 'UPI') {
      if (!validateUpiId(upiId)) {
        setError('Please enter a valid UPI ID (for example, name@bank).');
        return;
      }
    }

    setLoading(true);
    try {
      // Step 1: Confirm HMAC-signed intent server-side with idempotency protection
      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          intentId: intent.intentId,
          signature: intent.signature,
          orderNumber: intent.orderNumber,
          idempotencyKey: intent.idempotencyKey,
          paymentMethod,
          cardToken,
          upiId: paymentMethod === 'UPI' ? upiId.trim() : undefined,
        }),
      });
      const confirmData = await confirmRes.json();
      if (!confirmRes.ok) {
        throw new Error(confirmData.error || 'Payment authorization failed.');
      }
      const verifiedReceipt = confirmData as PaymentConfirmationResponse;

      // Immediately clear sensitive inputs from memory after tokenization & authorization
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');

      // Step 2: Persist order + public non-PII tracking + stock decrements atomically
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + (shippingMethod === 'Express' ? 2 : 5));
      const estimatedDelivery = deliveryDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const carrier = shippingMethod === 'Express' ? 'DHL Express' : 'FedEx Ground';
      const trackingNumber = `TRK${intent.orderNumber.replace('KVA-', '')}IN`;

      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', intent.orderNumber);
      const trackingRef = doc(db, 'tracking', intent.orderNumber);

      batch.set(orderRef, {
        orderNumber: intent.orderNumber,
        userId: currentUser.uid,
        customerName: sanitizeText(customerName, 100),
        customerEmail: sanitizeText(customerEmail, 160),
        customerPhone: sanitizeText(customerPhone, 30),
        shippingAddress: sanitizeText(shippingAddress, 240),
        shippingCity: sanitizeText(shippingCity, 80),
        shippingPostalCode: sanitizeText(shippingPostalCode, 20),
        shippingCountry: sanitizeText(shippingCountry, 60),
        shippingMethod,
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          name: i.name,
          finish: i.finish,
          unitPriceCents: i.unitPriceCents,
          quantity: i.quantity,
        })),
        subtotalCents: intent.subtotalCents,
        shippingCents: intent.shippingCents,
        taxCents: intent.taxCents,
        totalCents: intent.totalCents,
        paymentMethod,
        paymentStatus: verifiedReceipt.paymentStatus,
        paymentReceiptId: verifiedReceipt.receiptId,
        paymentSummary: verifiedReceipt.paymentSummary,
        status: 'Confirmed',
        carrier,
        trackingNumber,
        estimatedDelivery,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(trackingRef, {
        orderNumber: intent.orderNumber,
        userId: currentUser.uid,
        status: 'Confirmed',
        carrier,
        trackingNumber,
        estimatedDelivery,
        destinationCity: `${sanitizeText(shippingCity, 50)}, ${sanitizeText(shippingCountry, 25)}`,
        itemCount: items.reduce((acc, i) => acc + i.quantity, 0),
        timeline: [
          {
            status: 'Confirmed',
            label: 'Order confirmed & payment verified',
            location: 'MegaMart Fulfillment Center',
            timestamp: new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }),
            completed: true,
          },
          {
            status: 'Processing',
            label: 'Preparing hardware & quality check',
            location: 'MegaMart Fulfillment Center',
            timestamp: 'Pending',
            completed: false,
          },
          {
            status: 'Shipped',
            label: `Handed to ${carrier}`,
            location: 'In transit',
            timestamp: 'Pending',
            completed: false,
          },
          {
            status: 'Delivered',
            label: 'Delivered to destination',
            location: sanitizeText(shippingCity, 60),
            timestamp: `Est. ${estimatedDelivery}`,
            completed: false,
          },
        ],
        updatedAt: serverTimestamp(),
      });

      // Decrement stock for products synced in Firestore
      if (catalogExistsInFirestore) {
        for (const item of items) {
          const prodRef = doc(db, 'products', item.productId);
          const snap = await getDoc(prodRef);
          if (snap.exists()) {
            const currentStock = Number(snap.data().stock ?? 0);
            const nextStock = Math.max(0, currentStock - item.quantity);
            if (nextStock < currentStock) {
              batch.update(prodRef, {
                stock: nextStock,
                updatedAt: serverTimestamp(),
              });
            }
          }
        }
      }

      try {
        await batch.commit();
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, `orders/${intent.orderNumber}`);
      }

      setReceipt(verifiedReceipt);
      setConfirmedOrderNumber(intent.orderNumber);
      setConfirmedDelivery(estimatedDelivery);
      setStep('confirmation');
      onOrderComplete(intent.orderNumber);
    } catch (err) {
      setError(parseFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              {step === 'shipping' && 'Checkout · Shipping'}
              {step === 'payment' && 'Checkout · Secure Payment'}
              {step === 'confirmation' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close checkout"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1.35fr_0.9fr]">
          {/* Main column */}
          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            {step === 'shipping' && (
              <form onSubmit={handleShippingContinue} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Full name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Avery Chen"
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="avery@example.com"
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Phone (optional)
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Country
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingCountry}
                      onChange={(e) => setShippingCountry(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Street address
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="742 Market Street, Suite 4B"
                    className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Postal code
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingPostalCode}
                      onChange={(e) => setShippingPostalCode(e.target.value)}
                      placeholder="560001"
                      className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm font-mono text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Delivery speed
                  </span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setShippingMethod('Standard')}
                      className={`flex items-center justify-between border px-4 py-3 text-left text-xs transition-colors ${
                        shippingMethod === 'Standard'
                          ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900'
                          : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-zinc-950 dark:text-zinc-50">Standard · 5 days</p>
                        <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">FedEx Ground</p>
                      </div>
                      <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
                          ? 'Free'
                          : formatCurrencyPrecise(STANDARD_SHIPPING_CENTS)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShippingMethod('Express')}
                      className={`flex items-center justify-between border px-4 py-3 text-left text-xs transition-colors ${
                        shippingMethod === 'Express'
                          ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900'
                          : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-zinc-950 dark:text-zinc-50">Express · 2 days</p>
                        <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">DHL Express</p>
                      </div>
                      <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {formatCurrencyPrecise(EXPRESS_SHIPPING_CENTS)}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-md bg-zinc-900 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {loading ? 'Preparing secure session...' : 'Continue to Payment'}
                </button>
              </form>
            )}

            {step === 'payment' && (
              <form onSubmit={handleCompletePayment} className="space-y-5">
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to shipping
                </button>

                {!user && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border border-blue-200 bg-blue-50/70 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                    <p className="text-xs text-blue-900 dark:text-blue-200">
                      Sign in with Google to bind your order receipt and tracking history securely.
                    </p>
                    <button
                      type="button"
                      onClick={() => void onSignIn()}
                      className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
                    >
                      Sign in
                    </button>
                  </div>
                )}

                {/* Payment Method selector */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'Card', label: 'Card', icon: CreditCard },
                      { id: 'UPI', label: 'UPI', icon: Smartphone },
                      { id: 'Cash on Delivery', label: 'COD', icon: Truck },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      disabled={loading}
                      onClick={() => void handlePaymentMethodSwitch(id)}
                      className={`flex h-11 items-center justify-center gap-2 border text-xs font-medium transition-colors ${
                        paymentMethod === id
                          ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'Card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Cardholder name
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="cc-name"
                        value={cardholderName}
                        onChange={(e) => setCardholderName(e.target.value)}
                        placeholder="Avery Chen"
                        className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          Card number
                        </label>
                        {cardNumber.replace(/\D/g, '').length >= 4 && (
                          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {detectedBrand}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4532 0151 1283 0366"
                        className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 font-mono text-sm tracking-wider text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="09/28"
                          className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 font-mono text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          Security code
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          required
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="•••"
                          className="mt-1.5 h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 font-mono text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                        />
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      Card numbers are Luhn-checked and tokenized locally in your browser. Raw card digits never reach our servers or database. Test mode accepts valid Luhn numbers.
                    </p>
                  </div>
                )}

                {paymentMethod === 'UPI' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      UPI ID
                    </label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@okaxis"
                      className="h-10 w-full rounded-md border border-zinc-300 bg-transparent px-3 font-mono text-sm text-zinc-950 outline-none focus:border-blue-600 dark:border-zinc-700 dark:text-zinc-50 dark:focus:border-blue-400"
                    />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Your UPI handle is masked in receipts and never shared publicly.
                    </p>
                  </div>
                )}

                {paymentMethod === 'Cash on Delivery' && (
                  <div className="border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
                    Pay <span className="font-mono font-medium text-zinc-950 dark:text-zinc-50">{formatCurrencyPrecise(activeTotalCents)}</span> in cash or contactless card to the courier upon delivery. Your order will be confirmed immediately.
                  </div>
                )}

                {/* Security protocol strip */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    HMAC-SHA256 signed intent
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Idempotency guard</span>
                  <span aria-hidden="true">·</span>
                  <span>Tokenized receipt</span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {loading
                    ? 'Verifying & placing order...'
                    : paymentMethod === 'Cash on Delivery'
                      ? `Confirm Order · ${formatCurrencyPrecise(activeTotalCents)}`
                      : `Pay ${formatCurrencyPrecise(activeTotalCents)}`}
                </button>
              </form>
            )}

            {step === 'confirmation' && receipt && (
              <div className="py-4">
                <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-medium">Payment verified & order confirmed</span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Order <span className="font-mono">{confirmedOrderNumber}</span>
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Estimated delivery by {confirmedDelivery}. A receipt copy is saved to your account.
                </p>

                <dl className="mt-6 space-y-2.5 border-y border-zinc-200 py-5 text-xs dark:border-zinc-800">
                  <div className="flex justify-between">
                    <dt className="text-zinc-500 dark:text-zinc-400">Payment method</dt>
                    <dd className="font-mono text-zinc-900 dark:text-zinc-100">{receipt.paymentSummary}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500 dark:text-zinc-400">Payment status</dt>
                    <dd className="text-zinc-900 dark:text-zinc-100">{receipt.paymentStatus}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500 dark:text-zinc-400">Receipt ID</dt>
                    <dd className="font-mono text-zinc-900 dark:text-zinc-100">{receipt.receiptId}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500 dark:text-zinc-400">Auth code</dt>
                    <dd className="font-mono text-zinc-900 dark:text-zinc-100">{receipt.authCode}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-500 dark:text-zinc-400">Total</dt>
                    <dd className="font-mono font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
                      {formatCurrencyPrecise(receipt.amountCents)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onTrackOrder(confirmedOrderNumber);
                    }}
                    className="h-10 rounded-md bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Track Shipment
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 rounded-md border border-zinc-300 px-5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order summary column */}
          <aside className="border-t border-zinc-200 bg-[#F7F7F5] p-6 dark:border-zinc-800 dark:bg-[#151519] md:border-t-0 md:border-l sm:p-8">
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Order Summary</h3>
            <ul className="mt-4 divide-y divide-zinc-200/80 dark:divide-zinc-800">
              {items.map((item) => (
                <li key={item.productId} className="flex items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">{item.finish}</p>
                  </div>
                  <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {formatCurrencyPrecise(item.unitPriceCents * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
              <div className="flex justify-between">
                <dt className="text-zinc-500 dark:text-zinc-400">Subtotal</dt>
                <dd className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {formatCurrencyPrecise(intent ? intent.subtotalCents : subtotalCents)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500 dark:text-zinc-400">Shipping ({shippingMethod})</dt>
                <dd className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {(intent ? intent.shippingCents : shippingCents) === 0
                    ? 'Free'
                    : formatCurrencyPrecise(intent ? intent.shippingCents : shippingCents)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500 dark:text-zinc-400">GST (18%)</dt>
                <dd className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {formatCurrencyPrecise(intent ? intent.taxCents : taxCents)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-3 text-sm font-semibold dark:border-zinc-700">
                <dt className="text-zinc-950 dark:text-zinc-50">Total</dt>
                <dd className="font-mono tabular-nums text-zinc-950 dark:text-zinc-50">
                  {formatCurrencyPrecise(activeTotalCents)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
