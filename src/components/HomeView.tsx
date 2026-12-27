import { ArrowRight, Lock, MessageSquare, ShieldCheck, Truck } from 'lucide-react';
import type { Product, ProductCategory } from '../types.ts';
import { formatCurrency } from '../data/catalog.ts';
import { ProductMedia } from './ProductMedia.tsx';

interface HomeViewProps {
  products: Product[];
  onBrowseProducts: (category?: 'All' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onOpenAssistant: () => void;
  onGoTrackOrder: () => void;
}

export function HomeView({
  products,
  onBrowseProducts,
  onSelectProduct,
  onOpenAssistant,
  onGoTrackOrder,
}: HomeViewProps) {
  const featured = products.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      {/* Section 1: Minimalist Home Hero & Summary */}
      <section className="border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-stretch gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-12 lg:py-16">
          <div className="flex flex-col justify-between">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Minimalist Electronics Store
              </p>
              <h1 className="font-display mt-3 max-w-lg text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
                Essential tech for work, craft, and home.
              </h1>
              <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                MegaMart brings together precision-built computing hardware, wireless audio, imaging gear, ESP32 and Raspberry Pi maker kits, and calm smart home devices — all backed by tokenized checkout, live order tracking, and an AI shopping specialist.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onBrowseProducts('All')}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Browse All Products
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onGoTrackOrder}
                className="inline-flex h-11 items-center px-2 text-sm font-medium text-zinc-700 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-950 hover:decoration-zinc-900 dark:text-zinc-300 dark:decoration-zinc-700 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
              >
                Track an order
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBrowseProducts('All')}
            className="group relative aspect-[16/9] w-full overflow-hidden bg-[#161618] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:h-full lg:min-h-[420px]"
            aria-label="Browse all MegaMart electronic products"
          >
            <img
              src="/src/assets/images/hero_flagship_headphones_1798358019833.jpg"
              alt="MegaMart Studio H1 wireless headphones on dark basalt stone"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6">
              <p className="text-xs text-zinc-300">{products.length} curated devices across 6 categories</p>
              <p className="font-display mt-0.5 text-lg font-medium text-white">
                Explore the full catalog
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Section 2: Featured Highlights */}
      <section className="bg-[#F4F4F2] py-16 sm:py-20 dark:bg-[#0E0E11]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Highlights</p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                Selected hardware
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onBrowseProducts('All')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              Open Products Page
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product)}
                className="group flex flex-col text-left transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAEAE6] dark:bg-[#17171B]">
                  <ProductMedia
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    name={product.name}
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                  {product.category}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-zinc-950 group-hover:underline dark:text-zinc-50">
                    {product.name}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(product.priceCents)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Security, Tracking & Support Promise Strip */}
      <section className="border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 divide-y divide-zinc-200 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-zinc-800">
          <div className="py-10 md:pr-8">
            <Lock className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            <h3 className="font-display mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Tokenized secure checkout
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Card details are validated and tokenized locally before authorization. Every payment intent is HMAC-SHA256 signed with replay protection.
            </p>
          </div>
          <div className="py-10 md:px-8">
            <Truck className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            <h3 className="font-display mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Live order tracking
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Look up any shipment immediately by order number with full carrier milestones while keeping personal street addresses private.
            </p>
          </div>
          <div className="py-10 md:pl-8">
            <ShieldCheck className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            <h3 className="font-display mt-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              AI hardware assistant
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Ask about specs, compare laptops or maker kits, troubleshoot pairing and charging, or jump straight to your order status.
            </p>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Open assistant
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
