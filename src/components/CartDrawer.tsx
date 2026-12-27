import { useEffect } from 'react';
import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types.ts';
import { FREE_SHIPPING_THRESHOLD_CENTS, formatCurrencyPrecise } from '../data/catalog.ts';
import { ProductMedia } from './ProductMedia.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalCents = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents);
  const progressPct = Math.min(100, Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Shopping Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-zinc-100 px-6 py-3.5 dark:border-zinc-800/80">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {remainingForFreeShipping === 0
                ? 'Your order qualifies for complimentary standard shipping.'
                : `Add ${formatCurrencyPrecise(remainingForFreeShipping)} more for complimentary standard shipping.`}
            </p>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-zinc-900 transition-transform duration-300 dark:bg-zinc-100"
                style={{ transform: `translateX(-${100 - progressPct}%)` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-base font-medium text-zinc-900 dark:text-zinc-100">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-[240px] text-sm text-zinc-500 dark:text-zinc-400">
                Explore minimalist audio, input, wearable, and power hardware.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden bg-[#F1F1EF] dark:bg-[#17171B]">
                    <ProductMedia
                      src={item.imageUrl}
                      alt={item.name}
                      category="Computing"
                      name={item.name}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {item.finish}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-zinc-400 transition-colors hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex h-8 items-center border border-zinc-200 dark:border-zinc-700">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-full w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums text-zinc-900 dark:text-zinc-100">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQty(item.productId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-full w-7 items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
                        {formatCurrencyPrecise(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-zinc-200 px-6 py-5 dark:border-zinc-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
              <span className="font-mono text-base font-semibold tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatCurrencyPrecise(subtotalCents)}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Shipping and 18% GST calculated at checkout.
            </p>
            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
