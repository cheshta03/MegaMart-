import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';

export type ActiveView = 'home' | 'products' | 'track';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenAssistant: () => void;
  onOpenBag: () => void;
  bagCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Header({
  activeView,
  onNavigate,
  onOpenAssistant,
  onOpenBag,
  bagCount,
  theme,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-zinc-200/80 bg-[#FAFAFA]/92 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0A0A0B]/92">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:gap-8 sm:px-8">
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="MegaMart Home"
          className="inline-flex items-center rounded-md py-1 pr-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <BrandLogo size="md" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="flex items-center gap-4 text-sm font-medium sm:gap-7" aria-label="Primary">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeView === 'home'
                ? 'text-zinc-950 underline decoration-zinc-900 underline-offset-8 dark:text-zinc-50 dark:decoration-zinc-100'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeView === 'products'
                ? 'text-zinc-950 underline decoration-zinc-900 underline-offset-8 dark:text-zinc-50 dark:decoration-zinc-100'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Products
          </button>
          <button
            type="button"
            onClick={() => onNavigate('track')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              activeView === 'track'
                ? 'text-zinc-950 underline decoration-zinc-900 underline-offset-8 dark:text-zinc-50 dark:decoration-zinc-100'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="hidden whitespace-nowrap shrink-0 py-1 text-zinc-600 transition-colors hover:text-zinc-950 sm:inline-flex dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Support
          </button>
        </nav>

        {/* Zone 3: Theme toggle + Bag action */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="tabular-nums">{bagCount > 0 ? `Bag (${bagCount})` : 'Bag'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
