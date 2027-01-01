"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Crown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function PricingPage() {
  const router = useRouter();
  const { user, refreshAuth } = useAuth();
  const { showToast } = useToast();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [busy, setBusy] = useState(false);

  const togglePlus = async (active: boolean) => {
    if (!user) {
      router.push("/login?next=/pricing");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/user/plus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update membership.");
      await refreshAuth();
      showToast(data.message, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container-shell min-h-[70vh] py-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3.5 py-1 text-xs font-semibold text-green-700">
          <Crown size={14} /> ShopSphere Plus
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-slate-800 sm:text-4xl">
          Simple, transparent membership
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          Unlock free shipping on every order and exclusive PLUS15 discount coupons.
        </p>

        <div className="mt-6 inline-flex rounded-full bg-slate-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`rounded-full px-5 py-1.5 transition ${
              billing === "monthly" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`rounded-full px-5 py-1.5 transition ${
              billing === "yearly" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
            }`}
          >
            Yearly (Save 20%)
          </button>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8">
          <h2 className="text-lg font-semibold text-slate-800">Free</h2>
          <p className="mt-2 text-4xl font-semibold text-slate-900">₹0</p>
          <p className="mt-1 text-xs text-slate-500">Always free for shoppers</p>
          <ul className="mt-6 space-y-3 text-sm text-slate-600">
            {[
              "Shop from all verified sellers",
              "Free shipping on orders above ₹499",
              "NEW20 & SAVE10 public coupons",
              "Order tracking & product reviews",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check size={16} className="text-green-600" /> {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-lg border border-slate-200 py-2.5 text-center text-sm font-medium text-slate-500">
            Current Default Plan
          </div>
        </div>

        <div className="relative rounded-3xl border-2 border-green-500 bg-green-50/40 p-8 shadow-soft">
          <span className="absolute right-6 top-6 rounded-full bg-green-600 px-3 py-0.5 text-[11px] font-semibold text-white">
            Popular
          </span>
          <h2 className="text-lg font-semibold text-slate-800">Plus Member</h2>
          <p className="mt-2 text-4xl font-semibold text-slate-900">
            {billing === "monthly" ? "₹199" : "₹1,899"}
            <span className="text-sm font-normal text-slate-500">
              /{billing === "monthly" ? "month" : "year"}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Demo activation — no real payment charged
          </p>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            {[
              "Free shipping on ALL orders (no minimum)",
              "Exclusive PLUS15 extra 15% coupon",
              "Priority seller & admin support",
              "Plus badge next to your ShopSphere logo",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check size={16} className="text-green-600" /> {item}
              </li>
            ))}
          </ul>

          {user?.isPlusMember ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => togglePlus(false)}
              className="btn-outline mt-8 w-full py-3"
            >
              {busy ? "Updating..." : "Cancel Plus (Demo)"}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => togglePlus(true)}
              className="btn-green mt-8 w-full py-3"
            >
              {busy
                ? "Activating..."
                : user
                ? "Activate Plus (Demo)"
                : "Sign In to Join Plus"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
