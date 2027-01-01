"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { AnalyticsPoint } from "@/types";

export default function AnalyticsChart({
  data,
  title = "Revenue (Last 7 Days)",
}: {
  data: AnalyticsPoint[];
  title?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(100, ...data.map((d) => d.revenue));
  const active = hovered !== null ? data[hovered] : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-500">
            Hover a bar to inspect daily earnings and orders
          </p>
        </div>
        {active ? (
          <div className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            {active.label}: {formatPrice(active.revenue)} · {active.orders}{" "}
            {active.orders === 1 ? "order" : "orders"}
          </div>
        ) : (
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            7-day overview
          </div>
        )}
      </div>

      <div className="mt-6 flex h-52 items-end gap-3 sm:gap-5">
        {data.map((point, idx) => {
          const pct = point.revenue > 0 ? Math.max(8, (point.revenue / maxVal) * 100) : 4;
          const isHovered = hovered === idx;
          return (
            <button
              key={point.date}
              type="button"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(idx)}
              onBlur={() => setHovered(null)}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
            >
              <span className="text-[11px] font-medium text-slate-500 opacity-0 transition group-hover:opacity-100">
                {point.revenue > 0 ? formatPrice(point.revenue) : "₹0"}
              </span>
              <div className="relative flex h-40 w-full items-end overflow-hidden rounded-t-lg bg-slate-100">
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 ${
                    isHovered ? "bg-green-600" : "bg-green-500/85"
                  }`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span
                className={`text-xs font-medium ${
                  isHovered ? "text-slate-900" : "text-slate-500"
                }`}
              >
                {point.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
