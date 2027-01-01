"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";

export default function ManageProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/store/products", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load products.");
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Load failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleStock = async (product: Product) => {
    const nextInStock = !(product.inStock !== false && product.stock > 0);
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inStock: nextInStock,
          stock: nextInStock && product.stock <= 0 ? 10 : product.stock,
        }),
      });
      if (!res.ok) throw new Error("Could not update stock.");
      const updated = await res.json();
      setProducts((prev) => prev.map((p) => (p._id === product._id ? updated : p)));
      showToast(`Marked ${nextInStock ? "in stock" : "out of stock"}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  const deleteProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete product.");
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      showToast(`${product.name} deleted.`, "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading store products...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-slate-600">
            Manage <span className="font-semibold text-slate-800">Products</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} listed products in your store
          </p>
        </div>
        <Link href="/store/add-product" className="btn-green">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">MRP</th>
              <th className="px-4 py-3.5">Offer Price</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5">In Stock</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                  No products yet. Add your first product to get started!
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const active = product.inStock !== false && product.stock > 0;
                return (
                  <tr key={product._id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-11 w-11 rounded-lg bg-surface object-cover"
                        />
                        <span className="max-w-xs truncate font-medium text-slate-800">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{product.category}</td>
                    <td className="px-4 py-3.5 text-slate-400 line-through">
                      {formatPrice(product.mrp)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{product.stock}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        onClick={() => toggleStock(product)}
                        className={`relative h-6 w-11 rounded-full transition ${
                          active ? "bg-green-500" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                            active ? "left-5" : "left-0.5"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => deleteProduct(product)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
