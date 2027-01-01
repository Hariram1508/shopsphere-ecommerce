"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useToast } from "@/context/ToastContext";

export default function Banner() {
  const [open, setOpen] = useState(true);
  const { showToast } = useToast();

  if (!open) return null;

  const handleClaim = async () => {
    try {
      await navigator.clipboard.writeText("NEW20");
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
    showToast("Coupon NEW20 copied! Apply it in your cart for 20% off.", "success");
  };

  return (
    <div className="w-full bg-gradient-to-r from-violet-500 via-[#9938CA] to-[#E0724A] text-white">
      <div className="container-shell flex min-h-10 items-center justify-between gap-3 py-1.5 text-xs font-medium sm:text-sm">
        <p className="truncate">Get 20% OFF on Your First Order with code NEW20!</p>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={handleClaim}
            className="rounded-full bg-white px-4 py-1 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            Claim Offer
          </button>
          <button
            type="button"
            aria-label="Dismiss promo banner"
            onClick={() => setOpen(false)}
            className="rounded-full p-1 text-white/90 transition hover:bg-white/15"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
