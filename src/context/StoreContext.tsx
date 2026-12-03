import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  Banner,
  CartItem,
  CollectionInfo,
  Product,
  ProductColor,
  ProductFit,
  ProductSize,
  Review,
  User,
} from '../types';
import { resolveAssetUrl } from '../constants/assets';
import {
  FALLBACK_BANNERS,
  FALLBACK_COLLECTIONS,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
} from '../constants/catalogFallback';

export interface PaymentConfig {
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  codAvailable: boolean;
  freeShippingThreshold: number;
  standardShippingFee: number;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  products: Product[];
  collections: CollectionInfo[];
  banners: Banner[];
  reviews: Review[];
  paymentConfig: PaymentConfig;
  loadingStore: boolean;
  refreshStorefront: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;

  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;

  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;

  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  user: User | null;
  authToken: string | null;
  setSession: (user: User, token: string) => void;
  logout: () => void;
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;

  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'TR1ILD — Wear Your Vibe | Malayalam Streetwear',
    description:
      'Malayalam culture meets modern unisex streetwear. Heavyweight 180–240 GSM cotton tees, custom Malayalam Name Tees, and student exclusives.',
  },
  '/shop': {
    title: 'Shop All Streetwear | TR1ILD',
    description: 'Browse all TR1ILD Malayalam streetwear tees, oversized drops, and custom fits.',
  },
  '/new-arrivals': {
    title: 'New Arrivals | TR1ILD Malayalam Streetwear',
    description: 'Latest heavyweight Malayalam streetwear drops from our Kochi studio.',
  },
  '/best-sellers': {
    title: 'Best Sellers | TR1ILD Malayalam Streetwear',
    description: 'Most-loved TR1ILD unisex Malayalam tees across Kerala campuses.',
  },
  '/collections': {
    title: 'Collections | TR1ILD',
    description:
      'Explore Minimal Malayalam, Mood Series, Couple & Friends, Malayalam Name Tees, and Retro Kerala.',
  },
  '/student-offers': {
    title: 'Student Offers — Up to 30% Off | TR1ILD',
    description: 'Verified students aged 15–22 get 20%–30% off TR1ILD drops with campus ID verification.',
  },
  '/student-verification': {
    title: 'Verify Student ID | TR1ILD',
    description: 'Upload your school or college ID securely to unlock your TR1ILD student discount code.',
  },
  '/about': {
    title: 'About TR1ILD (Trill D) | Malayalam Culture Meets Streetwear',
    description: 'Discover the story, 220 GSM craft, and philosophy behind TR1ILD.',
  },
  '/contact': {
    title: 'Contact Us | TR1ILD Kochi Studio',
    description: 'Reach TR1ILD support for sizing, custom orders, or campus collaborations.',
  },
  '/faq': {
    title: 'FAQ | TR1ILD',
    description: 'Answers on sizing, custom Malayalam printing, student discounts, and delivery.',
  },
  '/size-guide': {
    title: 'Size Guide — Oversized & Regular Fits | TR1ILD',
    description: 'Detailed chest, length, and shoulder measurements for TR1ILD unisex fits.',
  },
  '/cart': {
    title: 'Shopping Bag | TR1ILD',
    description: 'Review your selected TR1ILD Malayalam streetwear items.',
  },
  '/checkout': {
    title: 'Secure Checkout | TR1ILD',
    description: 'Complete your TR1ILD order via Razorpay or Cash on Delivery.',
  },
  '/account': {
    title: 'My Account | TR1ILD',
    description: 'Manage your TR1ILD profile, saved addresses, wishlist, and order history.',
  },
  '/track-order': {
    title: 'Track Order | TR1ILD',
    description: 'Check live dispatch and delivery progress for your TR1ILD order.',
  },
  '/admin': {
    title: 'Admin Console | TR1ILD',
    description: 'TR1ILD store operations, inventory, student verifications, and analytics.',
  },
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<CollectionInfo[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
    razorpayConfigured: false,
    razorpayKeyId: null,
    codAvailable: true,
    freeShippingThreshold: 799,
    standardShippingFee: 79,
  });
  const [loadingStore, setLoadingStore] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Auth token kept strictly in JS/React memory (never localStorage/sessionStorage)
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshStorefront = useCallback(async () => {
    const applyFallback = () => {
      setProducts(FALLBACK_PRODUCTS);
      setCollections(FALLBACK_COLLECTIONS);
      setBanners(FALLBACK_BANNERS);
      setReviews(FALLBACK_REVIEWS);
    };

    try {
      const [sfRes, payRes] = await Promise.all([
        fetch('/api/storefront'),
        fetch('/api/config/payments'),
      ]);
      const sfIsJson = sfRes.headers.get('content-type')?.includes('application/json');
      if (sfRes.ok && sfIsJson) {
        const data = await sfRes.json();
        const normalizedProducts = (data.products || []).map((p: Product) => ({
          ...p,
          photoUrl: resolveAssetUrl(p.photoUrl),
        }));
        const normalizedCollections = (data.collections || []).map((c: CollectionInfo) => ({
          ...c,
          image: resolveAssetUrl(c.image),
        }));
        setProducts(normalizedProducts.length > 0 ? normalizedProducts : FALLBACK_PRODUCTS);
        setCollections(normalizedCollections.length > 0 ? normalizedCollections : FALLBACK_COLLECTIONS);
        setBanners((data.banners || []).length > 0 ? data.banners : FALLBACK_BANNERS);
        setReviews((data.reviews || []).length > 0 ? data.reviews : FALLBACK_REVIEWS);
      } else {
        applyFallback();
      }
      const payIsJson = payRes.headers.get('content-type')?.includes('application/json');
      if (payRes.ok && payIsJson) {
        const payData = await payRes.json();
        setPaymentConfig(payData);
      }
    } catch {
      applyFallback();
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    const onPop = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const baseRoute = '/' + (currentPath.split('/')[1] || '');
    const meta = ROUTE_META[currentPath] || ROUTE_META[baseRoute] || ROUTE_META['/'];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
  }, [currentPath]);

  const navigate = useCallback((path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'key'>) => {
      const customKey = (item.customName || '').trim();
      const key = `${item.productId}_${item.color}_${item.size}_${item.fit}_${customKey}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + item.quantity };
          return updated;
        }
        return [...prev, { ...item, key }];
      });
      setCartDrawerOpen(true);
      notify(`${item.name} added to bag`, 'success');
    },
    [notify]
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
    } else {
      setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, quantity) } : i)));
    }
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        notify(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [notify]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const setSession = useCallback((newUser: User, token: string) => {
    setUser(newUser);
    setAuthToken(token);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setAuthToken(null);
    notify('Signed out', 'info');
  }, [notify]);

  const apiFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      if (!(options.body instanceof FormData) && !headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...options, headers });
    },
    [authToken]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        currentPath,
        navigate,
        products,
        collections,
        banners,
        reviews,
        paymentConfig,
        loadingStore,
        refreshStorefront,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartDrawerOpen,
        setCartDrawerOpen,
        wishlist,
        toggleWishlist,
        isWishlisted,
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        user,
        authToken,
        setSession,
        logout,
        apiFetch,
        notify,
      }}
    >
      {children}

      {/* Non-blocking Toast Region */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 text-sm font-medium shadow-lg border transition-all ${
              toast.tone === 'error'
                ? 'bg-[#1F0E06] text-[#FFFFFF] border-[#C6E385]/40'
                : toast.tone === 'success'
                ? 'bg-[#1F0E06] text-[#C6E385] border-[#C6E385]'
                : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/20'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
