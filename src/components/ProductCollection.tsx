"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/types";
import ProductCard from "@/components/ProductCard";

type SortOrder = "featured" | "price-ascending" | "price-descending";

export default function ProductCollection({ products, initialQuery = "" }: { products: Product[]; initialQuery?: string }) {
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(product => product.category))).sort()], [products]);
  const filteredProducts = useMemo(() => {
    const query = initialQuery.toLocaleLowerCase();
    return products
      .filter(product => category === "All" || product.category === category)
      .filter(product => !query || `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase().includes(query))
      .sort((a, b) => {
        if (sortOrder === "price-ascending") return a.price - b.price;
        if (sortOrder === "price-descending") return b.price - a.price;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      });
  }, [category, initialQuery, products, sortOrder]);

  return <section id="products" className="container-shell scroll-mt-28 py-16">
    <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-brand">The collection</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-ink md:text-4xl">{initialQuery ? "Search results" : "Popular right now"}</h2>
        <p className="mt-2 text-slate-500">{initialQuery ? `Results for “${initialQuery}”` : "A few good things to get you started."}</p>
      </div>
      <div className="flex items-center justify-between gap-4 md:justify-end">
        <span className="text-sm font-semibold text-slate-500">{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}</span>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <span className="sr-only">Sort products</span>
          <select value={sortOrder} onChange={event => setSortOrder(event.target.value as SortOrder)} className="rounded-full border border-slate-200 bg-white px-3 py-2 outline-none focus:border-brand">
            <option value="featured">Featured</option>
            <option value="price-ascending">Price: low to high</option>
            <option value="price-descending">Price: high to low</option>
          </select>
        </label>
      </div>
    </div>
    <div className="-mx-1 mb-7 flex gap-2 overflow-x-auto px-1 pb-2" aria-label="Filter products by category">
      {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${category === item ? "bg-ink text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-brand hover:text-brand"}`}>{item}</button>)}
    </div>
    {filteredProducts.length > 0 ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{filteredProducts.map(product => <ProductCard key={product._id} product={product}/>)}</div> :
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <h3 className="text-lg font-bold text-ink">No products found</h3>
        <p className="mt-2 text-sm text-slate-500">Try another search or clear the filters to see all products.</p>
        <Link href="/#products" className="mt-5 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">Show all products</Link>
      </div>}
  </section>;
}
