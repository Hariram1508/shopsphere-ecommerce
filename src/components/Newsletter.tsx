"use client";

import { FormEvent, useState } from "react";
import Title from "@/components/Title";
import { useToast } from "@/context/ToastContext";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscription failed.");
      setEmail("");
      showToast(data.message || "Subscribed!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not subscribe.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container-shell my-24 flex flex-col items-center">
      <Title
        title="Join Newsletter"
        description="Subscribe to get exclusive deals, new gadget drops, and insider updates delivered straight to your inbox."
        visibleButton={false}
      />
      <form
        onSubmit={handleSubmit}
        className="mt-8 flex w-full max-w-xl items-center rounded-full border-2 border-white bg-slate-100 p-1.5 text-sm ring-1 ring-slate-200 transition focus-within:ring-green-300"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className="flex-1 bg-transparent pl-4 pr-2 text-sm text-slate-800 outline-none placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 rounded-full bg-green-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-green-600 active:scale-95 disabled:opacity-60 sm:px-7"
        >
          {busy ? "Joining..." : "Get Updates"}
        </button>
      </form>
    </section>
  );
}
