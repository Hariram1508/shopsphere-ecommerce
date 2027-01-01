"use client";

import { FormEvent, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { formatDate } from "@/lib/format";
import type { Coupon } from "@/types";

export default function AdminCouponsPage() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discount, setDiscount] = useState("15");
  const [expiresAt, setExpiresAt] = useState("2027-12-31");
  const [forNewUser, setForNewUser] = useState(false);
  const [forMember, setForMember] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/coupons", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setCoupons(Array.isArray(data.coupons) ? data.coupons : []));
  }, []);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          description,
          discount: Number(discount),
          expiresAt,
          forNewUser,
          forMember,
          isPublic: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create coupon.");
      setCoupons((prev) => [data.coupon, ...prev]);
      setCode("");
      setDescription("");
      showToast(`Coupon ${data.coupon.code} created!`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (coupon: Coupon) => {
    try {
      const res = await fetch(`/api/admin/coupons/${coupon._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete coupon.");
      setCoupons((prev) => prev.filter((c) => c._id !== coupon._id));
      showToast(`${coupon.code} deleted.`, "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Manage <span className="font-semibold text-slate-800">Coupons</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create promotional discount codes validated securely at checkout.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Add Coupon
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g. FESTIVE25)"
            className="field uppercase"
          />
          <input
            required
            type="number"
            min={1}
            max={90}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            placeholder="Discount %"
            className="field"
          />
        </div>
        <input
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Coupon description"
          className="field"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="field"
          />
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={forNewUser}
                onChange={(e) => setForNewUser(e.target.checked)}
                className="h-4 w-4 accent-green-600"
              />
              New Users Only
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={forMember}
                onChange={(e) => setForMember(e.target.checked)}
                className="h-4 w-4 accent-green-600"
              />
              Plus Members Only
            </label>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-green">
          {busy ? "Creating..." : "Add Coupon"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Code</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5">Discount</th>
              <th className="px-4 py-3.5">Eligibility</th>
              <th className="px-4 py-3.5">Expires</th>
              <th className="px-4 py-3.5 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="px-5 py-3.5 font-semibold text-slate-800">{c.code}</td>
                <td className="px-4 py-3.5 text-slate-600">{c.description}</td>
                <td className="px-4 py-3.5 font-semibold text-green-700">{c.discount}%</td>
                <td className="px-4 py-3.5 text-xs text-slate-500">
                  {c.forNewUser ? "New users" : c.forMember ? "Plus only" : "Everyone"}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-500">
                  {formatDate(c.expiresAt)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    aria-label={`Delete ${c.code}`}
                    onClick={() => handleDelete(c)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
