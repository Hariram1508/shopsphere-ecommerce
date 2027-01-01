"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import type { StoreInfo } from "@/types";

export default function ApproveStoresPage() {
  const { showToast } = useToast();
  const [stores, setStores] = useState<StoreInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stores?status=pending", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setStores(Array.isArray(data.stores) ? data.stores : []))
      .finally(() => setLoading(false));
  }, []);

  const decide = async (store: StoreInfo, status: "approved" | "rejected") => {
    try {
      const res = await fetch(`/api/admin/stores/${store._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Could not update store.");
      setStores((prev) => prev.filter((s) => s._id !== store._id));
      showToast(`${store.name} ${status}.`, status === "approved" ? "success" : "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading applications...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Approve <span className="font-semibold text-slate-800">Stores</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review pending seller store applications before they go live.
        </p>
      </div>

      {stores.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center text-sm text-slate-500">
          All caught up! No pending store applications right now.
        </div>
      ) : (
        <div className="space-y-4">
          {stores.map((store) => (
            <div
              key={store._id}
              className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 bg-surface object-cover"
                />
                <div>
                  <h2 className="text-base font-semibold text-slate-800">
                    {store.name}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      @{store.username}
                    </span>
                  </h2>
                  <p className="mt-1 max-w-xl text-sm text-slate-600">
                    {store.description}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {store.email} · {store.contact} · {store.address}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2.5">
                <button
                  type="button"
                  onClick={() => decide(store, "approved")}
                  className="btn-green px-4 py-2 text-xs"
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => decide(store, "rejected")}
                  className="btn-outline px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                >
                  <X size={15} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
