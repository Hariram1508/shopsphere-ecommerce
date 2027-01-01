"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";

export default function SearchAutocomplete({
  className = "",
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data.products) ? data.products : [];
        setResults(list.slice(0, 5));
        setOpen(true);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    setOpen(false);
    onNavigate?.();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="flex h-10 w-full items-center gap-2 rounded-full bg-slate-100 px-4 text-sm text-slate-600 transition focus-within:bg-slate-50 focus-within:ring-2 focus-within:ring-green-200"
      >
        <Search size={16} className="shrink-0 text-slate-400" />
        <input
          type="search"
          value={query}
          onFocus={() => {
            if (query.trim().length >= 2) setOpen(true);
          }}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products"
          aria-label="Search products"
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
        />
      </form>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft sm:left-auto sm:w-80">
          {loading ? (
            <p className="px-4 py-3 text-xs text-slate-500">Searching...</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-xs text-slate-500">
              No products matching &ldquo;{query.trim()}&rdquo;
            </p>
          ) : (
            <>
              <div className="divide-y divide-slate-100">
                {results.map((item) => (
                  <Link
                    key={item._id}
                    href={`/product/${item._id}`}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-slate-50"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 shrink-0 rounded-lg bg-surface object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.category}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-green-700">
                      {formatPrice(item.price)}
                    </span>
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex w-full items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-xs font-medium text-green-600 hover:bg-green-50"
              >
                View all results for &ldquo;{query.trim()}&rdquo;{" "}
                <ArrowRight size={13} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
