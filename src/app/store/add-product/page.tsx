"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useToast } from "@/context/ToastContext";
import { IMAGE_PRESETS, PRODUCT_CATEGORIES } from "@/lib/format";

export default function AddProductPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(PRODUCT_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [mrp, setMrp] = useState("");
  const [stock, setStock] = useState("15");
  const [image, setImage] = useState<string>(IMAGE_PRESETS[1].url);
  const [featured, setFeatured] = useState(true);
  const [bestSeller, setBestSeller] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          category,
          price: Number(price),
          mrp: Number(mrp || price),
          stock: Number(stock),
          image,
          featured,
          bestSeller,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add product.");
      showToast("Product added to your store!", "success");
      router.push("/store/manage-products");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save product.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Add New <span className="font-semibold text-slate-800">Product</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Publish a new item directly to the ShopSphere marketplace.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Choose Studio Image Preset
          </label>
          <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-9">
            {IMAGE_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                title={preset.label}
                onClick={() => setImage(preset.url)}
                className={`overflow-hidden rounded-xl border-2 p-0.5 transition ${
                  image === preset.url
                    ? "border-green-500 ring-2 ring-green-100"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              </button>
            ))}
          </div>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Or paste an https:// image URL"
            className="field mt-3"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Product Name
          </label>
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. EchoMini Smart Speaker"
            className="field"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Description
          </label>
          <textarea
            required
            rows={4}
            minLength={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Highlight key features, build quality, and battery life..."
            className="field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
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
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Actual Price (MRP ₹)
            </label>
            <input
              required
              type="number"
              min={1}
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              placeholder="e.g. 3499"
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
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 2299"
              className="field"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-slate-700">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-green-600"
            />
            Featured product
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={bestSeller}
              onChange={(e) => setBestSeller(e.target.checked)}
              className="h-4 w-4 accent-green-600"
            />
            Best Seller badge
          </label>
        </div>

        <button type="submit" disabled={busy} className="btn-green px-8 py-3">
          {busy ? "Adding..." : "Add Product"}
        </button>
      </form>
    </div>
  );
}
