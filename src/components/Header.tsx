"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Store,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (pathname?.startsWith("/store") || pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = search.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully.", "info");
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/pricing", label: "Plus" },
    { href: "/create-store", label: user?.store?.status === "approved" ? "My Store" : "Become Seller" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        {/* Brand wordmark matching GoCart aesthetic */}
        <Link href="/" className="relative flex shrink-0 items-center text-3xl font-semibold tracking-tight text-slate-700 sm:text-4xl">
          <span className="text-green-600">shop</span>sphere
          <span className="text-green-600">.</span>
          {user?.isPlusMember && (
            <span className="ml-1.5 -mt-4 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              plus
            </span>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
          {navLinks.map((item) => {
            const href =
              item.href === "/create-store" && user?.store?.status === "approved"
                ? "/store"
                : item.href;
            const active = pathname === href;
            return (
              <Link
                key={item.label}
                href={href}
                className={`transition hover:text-green-600 ${
                  active ? "font-semibold text-green-600" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search + Cart + Auth */}
        <div className="flex items-center gap-3 sm:gap-4">
          <form
            onSubmit={handleSearch}
            className="hidden h-10 w-52 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm text-slate-600 transition focus-within:ring-2 focus-within:ring-green-200 md:flex xl:w-64"
          >
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
            />
          </form>

          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-full px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
            aria-label={`Cart with ${count} items`}
          >
            <ShoppingCart size={20} />
            <span className="hidden sm:inline">Cart</span>
            <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-slate-700 px-1 text-[10px] font-semibold text-white">
              {count}
            </span>
          </Link>

          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-medium text-slate-700 transition hover:border-slate-300"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-green-100 text-xs font-semibold text-green-700">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate sm:inline">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-soft">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <div className="mt-1 space-y-0.5 text-sm">
                    <Link
                      href="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      <Package size={16} /> My Orders
                    </Link>
                    <Link
                      href="/pricing"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      <Crown size={16} className="text-amber-500" /> ShopSphere Plus
                    </Link>
                    <Link
                      href={user.store?.status === "approved" ? "/store" : "/create-store"}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      <Store size={16} className="text-green-600" />
                      {user.store?.status === "approved" ? "Seller Dashboard" : "Create Your Store"}
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        <LayoutDashboard size={16} className="text-indigo-600" /> Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-full bg-indigo-500 px-6 py-2 text-sm font-medium text-white transition hover:bg-indigo-600 sm:inline-flex"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <form
            onSubmit={handleSearch}
            className="mb-3 flex h-10 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm"
          >
            <Search size={16} className="text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="w-full bg-transparent outline-none"
            />
          </form>
          <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            {navLinks.map((item) => {
              const href =
                item.href === "/create-store" && user?.store?.status === "approved"
                  ? "/store"
                  : item.href;
              return (
                <Link
                  key={item.label}
                  href={href}
                  className="rounded-xl px-3 py-2.5 hover:bg-slate-50"
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/orders" className="rounded-xl px-3 py-2.5 hover:bg-slate-50">
              My Orders
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin" className="rounded-xl px-3 py-2.5 text-indigo-600 hover:bg-indigo-50">
                Admin Panel
              </Link>
            )}
            {!user && (
              <Link
                href="/login"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-white"
              >
                <User size={16} /> Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
