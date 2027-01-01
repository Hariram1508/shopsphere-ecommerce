"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  IndianRupee,
  Package,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Users,
} from "lucide-react";
import AnalyticsChart from "@/components/AnalyticsChart";
import { ORDER_STATUS_META, formatDate, formatPrice } from "@/lib/format";
import type { AnalyticsPoint, Order } from "@/types";

interface AdminStats {
  stats: {
    totalProducts: number;
    totalRevenue: number;
    totalOrders: number;
    totalStores: number;
    pendingStores: number;
    totalUsers: number;
  };
  analytics: AnalyticsPoint[];
  recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Could not load admin dashboard.");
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
    return <p className="text-sm text-slate-500">Loading platform analytics...</p>;
  }

  const cards = [
    { label: "Total Revenue", value: formatPrice(data.stats.totalRevenue), icon: IndianRupee, color: "bg-green-50 text-green-600" },
    { label: "Total Orders", value: String(data.stats.totalOrders), icon: Package, color: "bg-blue-50 text-blue-600" },
    { label: "Active Stores", value: String(data.stats.totalStores), icon: Store, color: "bg-indigo-50 text-indigo-600" },
    { label: "Pending Approvals", value: String(data.stats.pendingStores), icon: ShieldCheck, color: "bg-amber-50 text-amber-600" },
    { label: "Total Products", value: String(data.stats.totalProducts), icon: ShoppingBasket, color: "bg-purple-50 text-purple-600" },
    { label: "Registered Users", value: String(data.stats.totalUsers), icon: Users, color: "bg-slate-100 text-slate-700" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-slate-600">
            Admin <span className="font-semibold text-slate-800">Dashboard</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform-wide sales, active vendors, and order oversight.
          </p>
        </div>
        {data.stats.pendingStores > 0 && (
          <Link href="/admin/approve" className="btn-green">
            Review {data.stats.pendingStores} Pending Store
            {data.stats.pendingStores === 1 ? "" : "s"}
          </Link>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      <AnalyticsChart data={data.analytics} title="Platform Revenue (Last 7 Days)" />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-medium text-green-600 hover:underline">
            View all →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="py-2.5">Order</th>
                <th className="py-2.5">Store</th>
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
                    <td className="py-3 text-slate-600">{order.storeName || "Official"}</td>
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
      </div>
    </div>
  );
}
