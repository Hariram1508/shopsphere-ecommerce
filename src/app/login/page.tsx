"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { refreshAuth } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed.");
      await refreshAuth();
      showToast(
        mode === "login" ? "Welcome back!" : "Account created!",
        "success"
      );
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
      <div className="text-center">
        <Link
          href="/"
          className="text-3xl font-semibold tracking-tight text-slate-700"
        >
          <span className="text-green-600">shop</span>sphere
          <span className="text-green-600">.</span>
        </Link>
        <p className="mt-2 text-sm text-slate-500">
          {mode === "login"
            ? "Sign in to manage orders, reviews, and your store."
            : "Create your free ShopSphere account."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError("");
          }}
          className={`rounded-lg py-2 transition ${
            mode === "login" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
          }}
          className={`rounded-lg py-2 transition ${
            mode === "register"
              ? "bg-white text-slate-800 shadow-sm"
              : "text-slate-500"
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === "register" && (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Full Name
            </label>
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="field"
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Email Address
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Password
          </label>
          <input
            required
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="field"
          />
        </div>

        <button type="submit" disabled={busy} className="btn-green w-full py-3">
          {busy
            ? "Please wait..."
            : mode === "login"
            ? "Sign In"
            : "Create Account"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Need local demo accounts? Run{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
          npm run seed
        </code>{" "}
        after setting <code className="rounded bg-slate-100 px-1">MONGODB_URI</code>.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="container-shell flex min-h-[70vh] items-center justify-center py-12">
      <Suspense fallback={<p className="text-sm text-slate-500">Loading...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
