"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/types";

interface WishlistContextValue {
  items: Product[];
  has: (id: string) => boolean;
  toggle: (product: Product) => boolean;
  remove: (id: string) => void;
  clear: () => void;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "shopsphere-wishlist";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, ready]);

  const value = useMemo<WishlistContextValue>(() => {
    const idSet = new Set(items.map((i) => i._id));
    return {
      items,
      has: (id: string) => idSet.has(id),
      toggle: (product: Product) => {
        const exists = idSet.has(product._id);
        setItems((old) =>
          exists
            ? old.filter((i) => i._id !== product._id)
            : [product, ...old]
        );
        return !exists;
      },
      remove: (id: string) =>
        setItems((old) => old.filter((i) => i._id !== id)),
      clear: () => setItems([]),
      count: items.length,
    };
  }, [items]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
