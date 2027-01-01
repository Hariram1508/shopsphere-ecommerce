"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { ORDER_STATUS_META, formatDate, formatPrice } from "@/lib/format";
import type { Order, OrderStatus } from "@/types";

const STATUSES: OrderStatus[] = [
  "ORDER_PLACED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");

  useEffect(() => {
    fetch("/api/admin/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setOrders(Array.isArray(data.orders) ? data.orders : []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (
        q &&
        !`${order.orderNumber} ${order.storeName ?? ""} ${order.customer?.name ?? ""} ${order.customer?.email ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  const exportCsv = () => {
    const headers = [
      "Order Number",
      "Date",
      "Store",
      "Customer",
      "Email",
      "Payment",
      "Coupon",
      "Total (INR)",
      "Status",
    ];
    const rows = filtered.map((o) =>
      [
        o.orderNumber,
        formatDate(o.createdAt),
        o.storeName || "Official",
        o.customer?.name || "",
        o.customer?.email || "",
        o.paymentMethod,
        o.couponCode || "",
        o.total,
        o.status,
      ]
        .map(csvCell)
        .join(",")
    );
    const csv = [headers.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shopsphere-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} orders to CSV.`, "success");
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/store/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status.");
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
      showToast(`Order marked ${ORDER_STATUS_META[status].label}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error", "error");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading platform orders...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-slate-600">
            All <span className="font-semibold text-slate-800">Orders</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {filtered.length} of {orders.length} platform orders
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="btn-outline"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 sm:max-w-sm">
          <Search size={15} className="text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, store, customer..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "ALL" | OrderStatus)
          }
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-green-500"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s].label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Store</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                  No orders match your search criteria.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order._id}>
                  <td className="px-5 py-3.5 font-medium text-slate-800">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {order.storeName || "Official"}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{order.customer?.name}</p>
                    <p className="text-xs text-slate-400">{order.customer?.email}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order._id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
