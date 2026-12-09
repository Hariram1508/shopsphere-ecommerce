 "use client";
import Link from "next/link";
 import { Search, ShoppingBag, Store } from "lucide-react";
import { useCart } from "@/context/CartContext";
export default function Header() {
  const { count } = useCart();
  return <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
     <div className="container-shell flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 sm:flex-nowrap">
       <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-black tracking-tight text-ink sm:text-xl"><span className="rounded-xl bg-brand p-2 text-white"><Store size={18}/></span><span className="hidden min-[380px]:inline">ShopSphere</span></Link>
       <nav className="order-3 flex w-full items-center justify-center gap-7 border-t border-slate-100 pt-2 text-sm font-semibold text-slate-600 sm:order-none sm:w-auto sm:border-0 sm:pt-0"><Link href="/">Home</Link><a href="/#products">Shop</a><a href="/#why-us">Why us</a></nav>
       <div className="ml-auto flex items-center gap-3 sm:ml-0">
         <form action="/" role="search" className="flex h-10 items-center rounded-full border border-slate-200 bg-slate-50 pl-3 pr-1 transition focus-within:border-brand focus-within:bg-white">
           <Search size={16} className="shrink-0 text-slate-400"/>
           <input name="q" type="search" placeholder="Search products" aria-label="Search products" className="w-20 bg-transparent px-2 text-sm outline-none placeholder:text-slate-400 min-[380px]:w-28 sm:w-36 lg:w-48"/>
           <button type="submit" aria-label="Submit product search" className="rounded-full bg-ink p-2 text-white transition hover:bg-brand"><Search size={14}/></button>
         </form>
         <Link href="/cart" aria-label={`Shopping bag, ${count} items`} className="relative rounded-full border border-slate-200 p-2.5 text-ink transition hover:border-brand hover:text-brand"><ShoppingBag size={19}/><span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span></Link>
       </div>
    </div>
  </header>;
}
