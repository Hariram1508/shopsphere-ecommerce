"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingBasket,
  Star,
} from "lucide-react";
import AnalyticsChart from "@/components/AnalyticsChart";
import { ORDER_STATUS_META, formatDate, formatPrice } from "@/lib/format";
import type { AnalyticsPoint, Order } from "@/types";

interface DashboardResponse {
  stats: {
    totalProducts: number;
    totalOrders: number;
    totalEarnings: number;
    avgRating: number;
  };
  analytics: AnalyticsPoint[];
  recentOrders: Order[];
  lowStockProducts?: Array<{
    _id: string;
    name: string;
    category: string;
    stock: number;
    image: string;
  }>;
}

export default function StoreDashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/store/dashboard", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not load dashboard.");
        setData(json);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Error"));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }
  if (!data) {
    return <p className="text-sm text-slate-500">Loading store analytics...</p>;
  }

  const cards = [
    {
      label: "Total Products",
      value: String(data.stats.totalProducts),
      icon: ShoppingBasket,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Earnings",
      value: formatPrice(data.stats.totalEarnings),
      icon: IndianRupee,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Total Orders",
      value: String(data.stats.totalOrders),
      icon: Package,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Average Rating",
      value: data.stats.avgRating ? `${data.stats.avgRating.toFixed(1)} / 5` : "—",
      icon: Star,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Seller <span className="font-semibold text-slate-800">Dashboard</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track products, revenue trends, and recent store orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-800">
                  {card.value}
                </p>
              </div>
              <div className={`grid h-11 w-11 place-items-center rounded-xl ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      <AnalyticsChart data={data.analytics} title="Store Revenue (Last 7 Days)" />

      {data.lowStockProducts && data.lowStockProducts.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle size={17} className="text-amber-600" />
              Low-Stock Alerts ({data.lowStockProducts.length})
            </h2>
            <Link
              href="/store/manage-products"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Restock products →
            </Link>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {data.lowStockProducts.map((item) => (
              <div
                key={item._id}
                className="flex items-center gap-3 rounded-xl border border-amber-200/80 bg-white p-2.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-10 w-10 shrink-0 rounded-lg bg-surface object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {item.name}
                  </p>
                  <p
                    className={`text-[11px] font-medium ${
                      item.stock <= 0 ? "text-red-600" : "text-amber-700"
                    }`}
                  >
                    {item.stock <= 0 ? "Out of stock" : `Only ${item.stock} left`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Recent Orders</h2>
          <Link href="/store/orders" className="text-xs font-medium text-green-600 hover:underline">
            View all →
          </Link>
        </div>

        {data.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No orders received yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="py-2.5">Order</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5 text-right">Amount</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.ORDER_PLACED;
                  return (
                    <tr key={order._id}>
                      <td className="py-3 font-medium text-slate-800">{order.orderNumber}</td>
                      <td className="py-3 text-slate-600">{order.customer?.name}</td>
                      <td className="py-3 text-slate-500">{formatDate(order.createdAt)}</td>
                      <td className="py-3 text-right font-semibold text-slate-800">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-3 text-right">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}>
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
