"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { PRODUCT_CATEGORIES, formatPrice } from "@/lib/format";
import type { Product } from "@/types";

export default function ManageProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    mrp: "",
    stock: "",
    featured: false,
    bestSeller: false,
  });
  const [saving, setSaving] = useState(false);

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

  const openEdit = (product: Product) => {
    setEditing(product);
    setEditForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      mrp: String(product.mrp ?? product.price),
      stock: String(product.stock),
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
    });
  };

  const handleSaveEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${editing._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name,
          description: editForm.description,
          category: editForm.category,
          price: Number(editForm.price),
          mrp: Number(editForm.mrp),
          stock: Number(editForm.stock),
          featured: editForm.featured,
          bestSeller: editForm.bestSeller,
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Could not update product.");
      setProducts((prev) =>
        prev.map((p) => (p._id === editing._id ? updated : p))
      );
      setEditing(null);
      showToast("Product updated!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSaving(false);
    }
  };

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
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">MRP</th>
              <th className="px-4 py-3.5">Offer Price</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5">In Stock</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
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
                const low = active && product.stock <= 5;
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
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-medium ${
                          low ? "text-amber-700" : active ? "text-slate-600" : "text-red-600"
                        }`}
                      >
                        {product.stock}
                        {low ? " (Low)" : ""}
                      </span>
                    </td>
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
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openEdit(product)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-green-50 hover:text-green-600"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => deleteProduct(product)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Product Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editing.name}`}
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-800">
                Edit Product
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Product Name
              </label>
              <input
                required
                minLength={2}
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Description
              </label>
              <textarea
                required
                rows={3}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="field"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Category
                </label>
                <select
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="field"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Stock Quantity
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editForm.stock}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  className="field"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  MRP (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editForm.mrp}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, mrp: e.target.value }))
                  }
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Offer Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editForm.price}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className="field"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-sm text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editForm.featured}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      featured: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-green-600"
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editForm.bestSeller}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      bestSeller: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-green-600"
                />
                Best Seller
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-green px-6">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
