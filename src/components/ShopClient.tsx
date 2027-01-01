"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/types";

export default function ShopClient({
  products,
  initialQuery = "",
  initialCategory = "All",
  initialSort = "newest",
}: {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "All");
  const [sort, setSort] = useState(initialSort || "newest");
  const [onlyInStock, setOnlyInStock] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (onlyInStock && (p.inStock === false || p.stock <= 0)) return false;
      if (
        q &&
        !`${p.name} ${p.description} ${p.category} ${p.storeName ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === "best-selling") {
      return [...list].sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
    }
    if (sort === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sort === "rating") {
      return [...list].sort((a, b) => (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0));
    }
    return list;
  }, [products, query, category, sort, onlyInStock]);

  const clearFilters = () => {
    setQuery("");
    setCategory("All");
    setSort("newest");
    setOnlyInStock(false);
    router.replace("/shop");
  };

  return (
    <main className="container-shell min-h-[70vh] py-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-medium text-slate-600 sm:text-3xl">
            All <span className="font-semibold text-slate-800">Products</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filtered.length} of {products.length} curated items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-sm focus-within:border-green-500 focus-within:bg-white">
            <Search size={15} className="text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter products..."
              className="w-40 bg-transparent text-sm outline-none sm:w-52"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <label className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-sm text-slate-600">
            <SlidersHorizontal size={14} className="text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none"
            >
              <option value="newest">Newest</option>
              <option value="best-selling">Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </label>
        </div>
      </div>

      {/* Category Chips */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                category === cat
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-green-600"
          />
          In stock only
        </label>
      </div>

      {/* Product Grid */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {filtered.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-slate-800">
            No matching products found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Try clearing your filters or searching with another keyword.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="btn-dark mt-5"
          >
            Reset Filters
          </button>
        </div>
      )}
    </main>
  );
}
