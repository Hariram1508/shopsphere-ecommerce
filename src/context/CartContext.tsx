 "use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, Product } from "@/types";

type CartContextType = {
  items: CartItem[]; addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void; changeQty: (id: string, qty: number) => void;
  clearCart: () => void; count: number; total: number;
};
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("shopsphere-cart");
    if (saved) { try { setItems(JSON.parse(saved)); } catch { localStorage.removeItem("shopsphere-cart"); } }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("shopsphere-cart", JSON.stringify(items)); }, [items, ready]);
  const value = useMemo(() => ({
    items,
    addToCart: (product: Product) => setItems(old => {
      const found = old.find(i => i._id === product._id);
      return found ? old.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i) : [...old, { ...product, quantity: 1 }];
    }),
    removeFromCart: (id: string) => setItems(old => old.filter(i => i._id !== id)),
    changeQty: (id: string, qty: number) => setItems(old => old.map(i => i._id === id ? { ...i, quantity: Math.max(1, qty) } : i)),
    clearCart: () => setItems([]),
    count: items.reduce((n, i) => n + i.quantity, 0),
    total: items.reduce((n, i) => n + i.price * i.quantity, 0)
  }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
