import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { CartItem, Product, ProductCategory } from './types.ts';
import { STARTER_CATALOG } from './data/catalog.ts';
import {
  auth,
  db,
  googleProvider,
  testConnection,
} from './lib/firebase.ts';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Header, type ActiveView } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { ProductsView } from './components/ProductsView.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { OrderTrackingView } from './components/OrderTrackingView.tsx';
import { AssistantWidget } from './components/AssistantWidget.tsx';

function MegaMartApp() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  });

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [trackOrderTarget, setTrackOrderTarget] = useState('');

  const [user, setUser] = useState<User | null>(null);

  const [products, setProducts] = useState<Product[]>(STARTER_CATALOG);
  const [catalogExistsInFirestore, setCatalogExistsInFirestore] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantContextProduct, setAssistantContextProduct] = useState<Product | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('kova-cart');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  // Sync theme to <html> element and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('kova-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('kova-cart', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Verify Firestore connection once on boot
  useEffect(() => {
    void testConnection();
  }, []);

  // Load stock/price overrides from Firestore while preserving the complete expanded catalog
  const refreshCatalog = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'products'), limit(60)));
      if (!snap.empty) {
        const liveMap = new Map<string, Product>();
        snap.docs.forEach((d) => {
          const item = {
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          };
          if (item.active !== false) {
            liveMap.set(item.id, item);
          }
        });
        const merged = STARTER_CATALOG.map((base) => {
          const live = liveMap.get(base.id);
          return live ? { ...base, stock: live.stock } : base;
        });
        setProducts(merged);
        setCatalogExistsInFirestore(true);
      } else {
        setProducts(STARTER_CATALOG);
        setCatalogExistsInFirestore(false);
      }
    } catch {
      setProducts(STARTER_CATALOG);
      setCatalogExistsInFirestore(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Firebase auth state & customer profile sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        return;
      }

      if (nextUser.emailVerified && nextUser.email) {
        try {
          const profileRef = doc(db, 'users', nextUser.uid);
          const existing = await getDoc(profileRef);
          if (!existing.exists()) {
            await setDoc(profileRef, {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'MegaMart Customer').slice(0, 100),
              email: nextUser.email.slice(0, 160),
              role: 'customer',
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          // non-blocking profile sync
        }
      }
    });
    return unsubscribe;
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2600);
  }, []);

  const handleSignIn = useCallback(async (): Promise<User | null> => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const handleAddToBag = useCallback(
    (product: Product, qty = 1) => {
      if (product.stock <= 0) return;
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.productId === product.id ? { ...i, quantity: nextQty, maxStock: product.stock } : i,
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            sku: product.sku,
            name: product.name,
            finish: product.finish,
            imageUrl: product.imageUrl,
            unitPriceCents: product.priceCents,
            quantity: Math.min(qty, product.stock),
            maxStock: product.stock,
          },
        ];
      });
      showToast(`Added ${product.name} to bag`);
    },
    [showToast],
  );

  const handleUpdateQty = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.maxStock, quantity) }
          : i,
      ),
    );
  }, []);

  const handleRemoveFromBag = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const handleBrowseProducts = useCallback((category: 'All' | ProductCategory = 'All') => {
    setSelectedCategory(category);
    setActiveView('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleTrackOrder = useCallback((orderNumber: string) => {
    setTrackOrderTarget(orderNumber);
    setActiveView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAskAssistantAbout = useCallback((product: Product) => {
    setAssistantContextProduct(product);
    setAssistantOpen(true);
  }, []);

  const handleViewProductById = useCallback(
    (productId: string) => {
      const match = products.find((p) => p.id === productId);
      if (match) {
        setSelectedProduct(match);
      }
    },
    [products],
  );

  const bagCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-zinc-900 transition-colors duration-200 dark:bg-[#0A0A0B] dark:text-zinc-100">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAssistant={() => setAssistantOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        bagCount={bagCount}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            products={products}
            onBrowseProducts={handleBrowseProducts}
            onSelectProduct={setSelectedProduct}
            onOpenAssistant={() => setAssistantOpen(true)}
            onGoTrackOrder={() => {
              setActiveView('track');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'products' && (
          <ProductsView
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onSelectProduct={setSelectedProduct}
            onAddToBag={handleAddToBag}
          />
        )}

        {activeView === 'track' && (
          <OrderTrackingView
            user={user}
            initialOrderNumber={trackOrderTarget}
            onSignIn={handleSignIn}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-200/80 py-8 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-zinc-500 sm:px-8 dark:text-zinc-400">
          <p className="font-display font-medium text-zinc-900 dark:text-zinc-100">
            MegaMart · Minimalist Electronic Hardware
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleBrowseProducts('All')}
              className="hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('track');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="hover:text-zinc-950 dark:hover:text-zinc-100"
            >
              Support Assistant
            </button>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onAskAssistant={handleAskAssistantAbout}
      />

      <CartDrawer
        open={bagOpen}
        items={cart}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromBag}
        onCheckout={() => {
          setBagOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        user={user}
        onClose={() => setCheckoutOpen(false)}
        onSignIn={handleSignIn}
        catalogExistsInFirestore={catalogExistsInFirestore}
        onOrderComplete={() => {
          setCart([]);
          void refreshCatalog();
        }}
        onTrackOrder={handleTrackOrder}
      />

      {/* AI Shopping Assistant Floating Widget */}
      <AssistantWidget
        open={assistantOpen}
        onToggle={setAssistantOpen}
        products={products}
        contextProduct={assistantContextProduct}
        onClearContextProduct={() => setAssistantContextProduct(null)}
        onViewProduct={handleViewProductById}
        onAddToBag={(p) => handleAddToBag(p, 1)}
        onTrackOrder={handleTrackOrder}
      />

      {/* Minimal Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-950"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MegaMartApp />
    </ErrorBoundary>
  );
}
