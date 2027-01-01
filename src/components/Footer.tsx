"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/store") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white text-slate-500">
      <div className="container-shell">
        <div className="flex flex-col justify-between gap-10 py-14 md:flex-row">
          <div className="max-w-sm">
            <Link
              href="/"
              className="text-4xl font-semibold tracking-tight text-slate-700"
            >
              <span className="text-green-600">shop</span>sphere
              <span className="text-green-600">.</span>
            </Link>
            <p className="mt-5 text-sm leading-6">
              Welcome to ShopSphere, your destination for modern tech gadgets,
              workspace peripherals, and trusted independent sellers — all in
              one clean multi-vendor marketplace.
            </p>
            <div className="mt-6 flex items-center gap-3 text-xs font-medium">
              {["Instagram", "X / Twitter", "LinkedIn"].map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-600"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3">
            <div>
              <h3 className="mb-4 font-semibold uppercase tracking-wide text-slate-700">
                Products
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/shop?category=Earbuds" className="hover:text-green-600">
                    Earbuds
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Watch" className="hover:text-green-600">
                    Smart Watches
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Keyboard" className="hover:text-green-600">
                    Keyboards
                  </Link>
                </li>
                <li>
                  <Link href="/shop?category=Speakers" className="hover:text-green-600">
                    Speakers
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-semibold uppercase tracking-wide text-slate-700">
                Website
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/" className="hover:text-green-600">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/shop" className="hover:text-green-600">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-green-600">
                    Become Plus Member
                  </Link>
                </li>
                <li>
                  <Link href="/create-store" className="hover:text-green-600">
                    Create Your Store
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className="hover:text-green-600">
                    Track Orders
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="mb-4 font-semibold uppercase tracking-wide text-slate-700">
                Contact
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <Phone size={15} className="text-slate-400" />
                  <span>+91 98765 01234</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={15} className="text-slate-400" />
                  <span>support@shopsphere.example</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
                  <span>Chennai &amp; Bengaluru, India</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ShopSphere. All Rights Reserved.</p>
          <p>Multi-vendor marketplace built with Next.js &amp; MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
