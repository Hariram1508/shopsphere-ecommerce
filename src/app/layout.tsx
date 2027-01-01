import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Banner from "@/components/Banner";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "ShopSphere | Multi-Vendor Gadgets & Lifestyle Marketplace",
  description:
    "Discover curated tech gadgets, audio gear, workspace peripherals, and trusted independent sellers on ShopSphere.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans antialiased">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <Banner />
              <Header />
              {children}
              <Footer />
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
