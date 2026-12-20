'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { CartEntry } from '@/lib/types';

const CART_STORAGE_KEY = 'lunaaudio_cart_v1';

const DEFAULT_CART: CartEntry[] = [
  { productId: 'm1', quantity: 1 },
  { productId: 'dac01', quantity: 1 },
];

const cartListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartEntry[] = DEFAULT_CART;

function subscribeCart(listener: () => void): () => void {
  cartListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    cartListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function getCartSnapshot(): CartEntry[] {
  if (typeof window === 'undefined') return DEFAULT_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedItems;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedItems = DEFAULT_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      cachedItems = parsed.filter(
        (e): e is CartEntry =>
          Boolean(e) &&
          typeof e === 'object' &&
          typeof (e as CartEntry).productId === 'string' &&
          typeof (e as CartEntry).quantity === 'number' &&
          (e as CartEntry).quantity > 0
      );
      return cachedItems;
    }
  } catch {
    // Keep default seeded cart if localStorage is unavailable or corrupted
  }
  cachedItems = DEFAULT_CART;
  return cachedItems;
}

function getServerCartSnapshot(): CartEntry[] {
  return DEFAULT_CART;
}

function writeCartSnapshot(nextItems: CartEntry[]): void {
  const raw = JSON.stringify(nextItems);
  cachedRaw = raw;
  cachedItems = nextItems;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, raw);
    } catch {
      // Ignore storage quota errors
    }
  }
  cartListeners.forEach((listener) => listener());
}

const noopSubscribe = () => () => {};

interface CartContextValue {
  items: CartEntry[];
  totalCount: number;
  isHydrated: boolean;
  addItem: (productId: string, quantity: number, maxStock: number, productName?: string) => boolean;
  updateQuantity: (productId: string, quantity: number, maxStock: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  showToast: (message: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const isHydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const addItem = useCallback(
    (productId: string, quantity: number, maxStock: number, productName?: string): boolean => {
      if (maxStock <= 0 || quantity <= 0) return false;
      const prev = getCartSnapshot();
      const existing = prev.find((item) => item.productId === productId);
      let added = false;
      let nextItems = prev;

      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantity);
        if (nextQty !== existing.quantity) {
          added = true;
          nextItems = prev.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          );
        }
      } else {
        added = true;
        nextItems = [...prev, { productId, quantity: Math.min(maxStock, quantity) }];
      }

      if (added) {
        writeCartSnapshot(nextItems);
      }

      if (productName) {
        if (added) {
          showToast(
            quantity > 1
              ? `${quantity}x ${productName} ditambahkan ke keranjang.`
              : `${productName} ditambahkan ke keranjang.`
          );
        } else {
          showToast(`Jumlah ${productName} sudah mencapai batas stok (${maxStock} unit).`);
        }
      }
      return added;
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, quantity: number, maxStock: number) => {
    const prev = getCartSnapshot();
    const nextItems =
      quantity <= 0
        ? prev.filter((item) => item.productId !== productId)
        : prev.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(Math.max(1, quantity), Math.max(1, maxStock)) }
              : item
          );
    writeCartSnapshot(nextItems);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = getCartSnapshot();
    writeCartSnapshot(prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartSnapshot([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      showToast,
    }),
    [items, totalCount, isHydrated, addItem, updateQuantity, removeItem, clearCart, showToast]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-6 py-4 rounded-DEFAULT shadow-md flex items-center gap-2 transition-opacity"
        >
          <CheckCircle2 className="w-4 h-4 text-light-inverse-primary shrink-0" aria-hidden="true" />
          <span className="text-body-md">{toastMsg}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
