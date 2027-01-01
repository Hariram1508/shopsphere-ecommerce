"use client";

import { useEffect, useState } from "react";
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

export default function StoreOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/store/orders", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load orders.");
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch((err) => showToast(err instanceof Error ? err.message : "Error", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const res = await fetch(`/api/store/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update order.");
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: data.order.status, isPaid: data.order.isPaid } : o))
      );
      showToast(`Order marked ${ORDER_STATUS_META[status].label}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading store orders...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-slate-600">
          Store <span className="font-semibold text-slate-800">Orders</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update fulfillment statuses to notify your customers.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Items</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Payment</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-slate-500">
                  No orders yet for this store.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-5 py-3.5 font-medium text-slate-800">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{order.customer.name}</p>
                    <p className="max-w-48 truncate text-xs text-slate-500">
                      {order.customer.email}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {order.items.reduce((n, i) => n + i.quantity, 0)} items
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {order.paymentMethod === "ONLINE_DEMO" ? "Online" : "COD"}
                    {order.couponCode && (
                      <span className="ml-1.5 rounded bg-green-100 px-1.5 py-0.5 font-semibold text-green-700">
                        {order.couponCode}
                      </span>
                    )}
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
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-green-500"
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
