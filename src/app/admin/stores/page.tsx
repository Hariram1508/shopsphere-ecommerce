"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, Mail, MapPin, Phone } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import type { StoreInfo } from "@/types";

export default function AdminStoresPage() {
  const { showToast } = useToast();
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stores?status=approved", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setStores(Array.isArray(data.stores) ? data.stores : []))
      .finally(() => setLoading(false));
  }, []);

  const toggleActive = async (store: StoreInfo) => {
    const nextActive = !store.isActive;
    try {
      const res = await fetch(`/api/admin/stores/${store._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) throw new Error("Update failed.");
      setStores((prev) =>
        prev.map((s) => (s._id === store._id ? { ...s, isActive: nextActive } : s))
      );
      showToast(
        `${store.name} ${nextActive ? "activated" : "paused"}.`,
        "success"
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading stores...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Live <span className="font-semibold text-slate-800">Stores</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {stores.length} approved seller stores on the platform
        </p>
      </div>

      <div className="space-y-4">
        {stores.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No approved stores yet.
          </div>
        ) : (
          stores.map((store) => (
            <div
              key={store._id}
              className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-surface object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/seller/${store.username}`}
                      className="text-base font-semibold text-slate-800 hover:text-green-600"
                    >
                      {store.name}
                    </Link>
                    <BadgeCheck size={16} className="text-green-600" />
                    <span className="text-xs text-slate-400">@{store.username}</span>
                  </div>
                  <p className="mt-1 max-w-xl text-xs text-slate-600">
                    {store.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {store.address}
                    </span>
                    <span className="flex items-center gap-1">
                      <Mail size={12} /> {store.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone size={12} /> {store.contact}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">
                  {store.isActive ? "Active" : "Paused"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={store.isActive}
                  onClick={() => toggleActive(store)}
                  className={`relative h-6 w-11 rounded-full transition ${
                    store.isActive ? "bg-green-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                      store.isActive ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
