import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { Product, ProductCategory } from '../types.ts';
import { CATEGORY_LIST, formatCurrency } from '../data/catalog.ts';
import { ProductMedia } from './ProductMedia.tsx';

interface ProductsViewProps {
  products: Product[];
  selectedCategory: 'All' | ProductCategory;
  onSelectCategory: (category: 'All' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onAddToBag: (product: Product, qty: number) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const ALL_TABS: Array<'All' | ProductCategory> = ['All', ...CATEGORY_LIST];

export function ProductsView({
  products,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToBag,
}: ProductsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const queryOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catOk && queryOk;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceCents - b.priceCents);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceCents - a.priceCents);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
      {/* Page Heading & Utility Controls */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Catalog · <span className="tabular-nums">{filteredProducts.length}</span> of{' '}
            <span className="tabular-nums">{products.length}</span> devices
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
            All Products
          </h1>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search laptops, ESP32, bulbs..."
              aria-label="Search products"
              className="h-9 w-full rounded-md border border-zinc-300 bg-white pr-3 pl-9 text-xs text-zinc-950 outline-none focus:border-blue-600 sm:w-60 dark:border-zinc-700 dark:bg-[#131316] dark:text-zinc-50 dark:focus:border-blue-400"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort products"
            className="h-9 rounded-md border border-zinc-300 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-blue-600 dark:border-zinc-700 dark:bg-[#131316] dark:text-zinc-100"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Interactive Category Tabs */}
      <div
        className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Product categories"
      >
        {ALL_TABS.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            onClick={() => onSelectCategory(cat)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3-Column Uniform Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 border border-dashed border-zinc-300 py-16 text-center dark:border-zinc-800">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No matching products found
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              setSearchQuery('');
            }}
            className="mt-3 text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const outOfStock = product.stock <= 0;
            const lowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;
            return (
              <article
                key={product.id}
                className="group flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F1EF] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-[#16161A]"
                >
                  <ProductMedia
                    src={product.imageUrl}
                    alt={product.name}
                    category={product.category}
                    name={product.name}
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </button>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>
                      {product.category} · {product.finish}
                    </span>
                    {outOfStock ? (
                      <span className="text-red-600 dark:text-red-400">Out of stock</span>
                    ) : lowStock ? (
                      <span className="text-amber-700 dark:text-amber-400">Low stock</span>
                    ) : null}
                  </div>

                  <div className="mt-1.5 flex items-baseline justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="font-display text-left text-base font-semibold tracking-tight text-zinc-950 hover:underline dark:text-zinc-50"
                    >
                      {product.name}
                    </button>
                    <span className="font-mono shrink-0 text-[15px] tabular-nums text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(product.priceCents)}
                    </span>
                  </div>

                  <p className="mt-2 mb-5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {product.description}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      Specifications
                    </button>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => onAddToBag(product, 1)}
                      className="inline-flex h-8 items-center gap-1.5 rounded bg-zinc-900 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
