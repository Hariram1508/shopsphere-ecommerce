"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Product } from "@/types";

type CartContextType = {
  items: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (id: string) => void;
  changeQty: (id: string, qty: number) => void;
  clearCart: () => void;
  count: number;
  total: number;
  mrpTotal: number;
};

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "shopsphere-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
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

  const value = useMemo<CartContextType>(
    () => ({
      items,
      addToCart: (product: Product, qty = 1) => {
        const amount = Math.max(1, Math.floor(qty));
        setItems((old) => {
          const found = old.find((i) => i._id === product._id);
          if (found) {
            const nextQty = Math.min(product.stock > 0 ? product.stock : 20, found.quantity + amount);
            return old.map((i) =>
              i._id === product._id ? { ...i, quantity: nextQty } : i
            );
          }
          return [
            ...old,
            {
              ...product,
              mrp: product.mrp >= product.price ? product.mrp : product.price,
              quantity: Math.min(product.stock > 0 ? product.stock : 20, amount),
            },
          ];
        });
      },
      removeFromCart: (id: string) =>
        setItems((old) => old.filter((i) => i._id !== id)),
      changeQty: (id: string, qty: number) =>
        setItems((old) =>
          old.map((i) => {
            if (i._id !== id) return i;
            const max = i.stock > 0 ? i.stock : 20;
            return { ...i, quantity: Math.max(1, Math.min(max, qty)) };
          })
        ),
      clearCart: () => setItems([]),
      count: items.reduce((n, i) => n + i.quantity, 0),
      total: items.reduce((n, i) => n + i.price * i.quantity, 0),
      mrpTotal: items.reduce(
        (n, i) => n + Math.max(i.mrp ?? i.price, i.price) * i.quantity,
        0
      ),
    }),
    [items]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
