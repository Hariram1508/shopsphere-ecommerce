"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Clock, Store, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { IMAGE_PRESETS, slugifyUsername } from "@/lib/format";
import type { StoreInfo } from "@/types";

export default function CreateStorePage() {
  const { user, loading: authLoading, refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [myStore, setMyStore] = useState<StoreInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [logo, setLogo] = useState<string>(IMAGE_PRESETS[1].url);

  useEffect(() => {
    if (authLoading) return;
    if (user && !email) setEmail(user.email);
    fetch("/api/stores", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.myStore) setMyStore(data.myStore);
      })
      .finally(() => setLoading(false));
  }, [authLoading, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username: username || slugifyUsername(name),
          description,
          email,
          contact,
          address,
          logo,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit store application.");
      setMyStore(data.store);
      await refreshAuth();
      showToast("Store application submitted for admin approval!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to submit.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="container-shell min-h-[65vh] py-16">
        <p className="text-sm text-slate-500">Loading seller portal...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-green-100 text-green-600">
          <Store size={30} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-slate-800">
          Start selling on ShopSphere
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Sign in or create an account to apply for your own multi-vendor storefront,
          upload products, and track sales analytics.
        </p>
        <Link href="/login?next=/create-store" className="btn-green mt-6">
          Sign In to Apply
        </Link>
      </main>
    );
  }

  if (myStore) {
    return (
      <main className="container-shell flex min-h-[65vh] items-center justify-center py-14">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          {myStore.status === "approved" ? (
            <CheckCircle2 size={46} className="mx-auto text-green-600" />
          ) : myStore.status === "rejected" ? (
            <XCircle size={46} className="mx-auto text-red-500" />
          ) : (
            <Clock size={46} className="mx-auto text-amber-500" />
          )}
          <h1 className="mt-4 text-2xl font-semibold text-slate-800">
            {myStore.name}
          </h1>
          <p className="mt-1 text-xs text-slate-500">@{myStore.username}</p>
          <p className="mt-4 text-sm text-slate-600">
            {myStore.status === "approved"
              ? "Your store is live and approved! Manage products and orders from your seller dashboard."
              : myStore.status === "rejected"
              ? "Your store application was declined by an administrator."
              : "Your store application is under review. Once approved by an admin, you can start listing products."}
          </p>
          <div className="mt-7 flex justify-center gap-3">
            {myStore.status === "approved" && (
              <Link href="/store" className="btn-green">
                Open Seller Dashboard
              </Link>
            )}
            <Link href="/" className="btn-outline">
              Back Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container-shell max-w-2xl py-12">
      <h1 className="text-3xl font-medium text-slate-600">
        Add Your <span className="font-semibold text-slate-800">Store</span>
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Launch your storefront on ShopSphere. Applications are reviewed and approved
        from the Admin panel.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
      >
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Store Logo Preset
          </label>
          <div className="flex flex-wrap gap-2.5">
            {IMAGE_PRESETS.slice(0, 6).map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setLogo(preset.url)}
                className={`overflow-hidden rounded-xl border-2 p-0.5 transition ${
                  logo === preset.url ? "border-green-500" : "border-slate-200"
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="h-12 w-12 rounded-lg object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Store Name
            </label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!username) setUsername(slugifyUsername(e.target.value));
              }}
              placeholder="e.g. PixelGear Studio"
              className="field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Store Username (URL)
            </label>
            <input
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(slugifyUsername(e.target.value))}
              placeholder="pixelgear"
              className="field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Description
          </label>
          <textarea
            required
            rows={3}
            minLength={10}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell shoppers what makes your products special..."
            className="field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Business Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Contact Number
            </label>
            <input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="+91 98765 43210"
              className="field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Business Address
          </label>
          <textarea
            required
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, city, state, PIN"
            className="field"
          />
        </div>

        <button type="submit" disabled={busy} className="btn-dark w-full py-3.5">
          {busy ? "Submitting..." : "Submit Store Application"}
        </button>
      </form>
    </main>
  );
}
