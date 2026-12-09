import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { CartProvider } from "@/context/CartContext";
export const metadata: Metadata = { title: "ShopSphere | Everyday finds, made better", description: "A modern online shopping experience." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><CartProvider><Header/>{children}<footer className="mt-20 border-t border-slate-100 bg-white"><div className="container-shell flex flex-col justify-between gap-3 py-8 text-sm text-slate-500 sm:flex-row"><span>© 2026 ShopSphere. Built with Next.js.</span><span>Thoughtful finds. Better everyday.</span></div></footer></CartProvider></body></html>;
}
