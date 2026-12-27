import { useEffect, useState } from 'react';
import { MessageSquare, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import type { Product } from '../types.ts';
import { formatCurrency } from '../data/catalog.ts';
import { ProductMedia } from './ProductMedia.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, quantity: number) => void;
  onAskAssistant: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
  onAskAssistant,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative grid w-full max-w-4xl max-h-[90vh] overflow-y-auto grid-cols-1 border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#131316] md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-md bg-white/90 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:bg-zinc-900/90 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Studio photography */}
        <div className="aspect-[4/3] bg-[#F1F1EF] dark:bg-[#17171B] md:aspect-auto md:min-h-[460px]">
          <ProductMedia
            src={product.imageUrl}
            alt={product.name}
            category={product.category}
            name={product.name}
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.finish}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {product.name}
            </h2>

            <div className="mt-2 flex items-baseline justify-between border-b border-zinc-200 pb-5 dark:border-zinc-800">
              <span className="font-mono text-xl font-medium tabular-nums text-zinc-950 dark:text-zinc-50">
                {formatCurrency(product.priceCents)}
              </span>
              <span
                className={`text-xs font-medium ${
                  outOfStock
                    ? 'text-red-600 dark:text-red-400'
                    : lowStock
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {outOfStock
                  ? 'Out of stock'
                  : lowStock
                    ? `Low stock · ${product.stock} left`
                    : `In stock · ${product.stock} available`}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>

            <div className="mt-6">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Specifications
              </h3>
              <ul className="mt-3 space-y-2 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
                {product.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-zinc-600 dark:text-zinc-400"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 items-center border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-9 items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center font-mono text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-full w-9 items-center justify-center text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  onAddToBag(product, quantity);
                  onClose();
                }}
                className="flex h-10 flex-1 items-center justify-center rounded-md bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {outOfStock ? 'Unavailable' : `Add to Bag · ${formatCurrency(product.priceCents * quantity)}`}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAssistant(product);
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-zinc-200 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-50"
            >
              <MessageSquare className="h-4 w-4" />
              Ask Assistant About This Device
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" />
                Free shipping over ₹4,999
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                {product.warrantyMonths}-month warranty
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
