"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Home,
  LayoutList,
  PlusSquare,
  SquarePen,
  Store,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
  { href: "/store", label: "Dashboard", icon: Home },
  { href: "/store/add-product", label: "Add Product", icon: PlusSquare },
  { href: "/store/manage-products", label: "Manage Products", icon: SquarePen },
  { href: "/store/orders", label: "Orders", icon: LayoutList },
];

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading seller dashboard...
      </div>
    );
  }

  const allowed =
    user &&
    (user.role === "admin" ||
      (user.store && user.store.status === "approved"));

  if (!allowed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-green-100 text-green-600">
          <Store size={30} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-slate-800">
          Seller Store Access Required
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Sign in with an approved seller store account (or an admin account) to manage
          products, inventory, and orders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!user ? (
            <Link href="/login?next=/store" className="btn-green">
              Sign In
            </Link>
          ) : (
            <Link href="/create-store" className="btn-green">
              Apply for a Store
            </Link>
          )}
          <Link href="/" className="btn-outline">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-2xl font-semibold tracking-tight text-slate-700">
            <span className="text-green-600">shop</span>sphere
            <span className="text-green-600">.</span>
          </Link>
          <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-semibold text-green-700">
            Store
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-slate-600 sm:inline">
            {user.store?.name || "Admin Official Store"}
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={14} /> Storefront
          </Link>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white p-4 md:block">
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <img
              src={user.store?.logo || "/images/prod-speaker.jpg"}
              alt={user.store?.name || "Store"}
              className="h-10 w-10 rounded-full border border-slate-200 bg-white object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.store?.name || "ShopSphere"}
              </p>
              <p className="truncate text-xs text-green-600">Approved Seller</p>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border-r-4 border-green-500 bg-green-50 text-green-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Nav Strip */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-8">
          <nav className="no-scrollbar mb-6 flex gap-2 overflow-x-auto md:hidden">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium ${
                    active
                      ? "bg-green-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {children}
        </main>
      </div>
    </div>
  );
}
