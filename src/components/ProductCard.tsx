 "use client";
 import { Check, ShoppingCart, Star } from "lucide-react";
 import { useEffect, useRef, useState } from "react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartContext";
export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
   const [added, setAdded] = useState(false);
   const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
   useEffect(() => () => {
     if (resetTimer.current) clearTimeout(resetTimer.current);
   }, []);
   const inStock = product.stock > 0;
   const handleAddToCart = () => {
     addToCart(product);
     setAdded(true);
     if (resetTimer.current) clearTimeout(resetTimer.current);
     resetTimer.current = setTimeout(() => setAdded(false), 1500);
   };
  return <article className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft transition hover:-translate-y-1">
     <div className="relative aspect-[4/3] overflow-hidden bg-slate-100"><img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>{product.featured && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-brand">Featured</span>}<span className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-bold ${inStock ? "bg-white/95 text-emerald-700" : "bg-red-600 text-white"}`}>{inStock ? "In stock" : "Sold out"}</span></div>
    <div className="p-5"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-widest text-brand">{product.category}</span><span className="flex items-center gap-1 text-xs text-amber-500"><Star size={13} fill="currentColor"/> 4.8</span></div>
      <h3 className="font-bold text-ink">{product.name}</h3><p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{product.description}</p>
       <div className="mt-5 flex items-center justify-between gap-2"><span className="text-lg font-black text-ink sm:text-xl">₹{product.price.toLocaleString("en-IN")}</span><button type="button" onClick={handleAddToCart} disabled={!inStock} aria-live="polite" className="flex min-h-10 items-center gap-2 rounded-full bg-ink px-3 py-2.5 text-xs font-bold text-white transition hover:bg-brand disabled:cursor-not-allowed disabled:bg-slate-300 sm:px-4">{added ? <><Check size={15}/> Added!</> : <><ShoppingCart size={15}/> Add to cart</>}</button></div>
    </div>
  </article>;
}
