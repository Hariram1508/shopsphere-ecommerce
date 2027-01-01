"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileText, Package } from "lucide-react";
import InvoiceModal from "@/components/InvoiceModal";
import { useAuth } from "@/context/AuthContext";
import { ORDER_STATUS_META, formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/types";

const STEPS = ["Order Placed", "Processing", "Shipped", "Delivered"];

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/orders", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load orders.");
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Error"))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <main className="container-shell min-h-[65vh] py-16">
        <p className="text-sm text-slate-500">Loading your orders...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <Package size={40} className="text-slate-300" />
        <h1 className="mt-4 text-2xl font-semibold text-slate-800">
          Sign in to track your orders
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          View order status, invoices, and delivery timelines in one place.
        </p>
        <Link href="/login?next=/orders" className="btn-dark mt-6">
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="container-shell min-h-[70vh] py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-medium text-slate-600 sm:text-3xl">
          My <span className="font-semibold text-slate-800">Orders</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Showing {orders.length} {orders.length === 1 ? "order" : "orders"}
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <Package size={36} className="mx-auto text-slate-300" />
          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            No orders yet
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            When you place an order, it will appear here with live tracking updates.
          </p>
          <Link href="/shop" className="btn-green mt-6">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.ORDER_PLACED;
            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5 text-xs text-slate-600">
                  <div className="flex flex-wrap gap-x-6 gap-y-1">
                    <span>
                      Order <b className="text-slate-800">{order.orderNumber}</b>
                    </span>
                    <span>{formatDate(order.createdAt)}</span>
                    <span>Store: {order.storeName || "ShopSphere Official"}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-slate-800">
                      {formatPrice(order.total)}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}
                    >
                      {meta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(order)}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 transition hover:border-green-300 hover:text-green-700"
                    >
                      <FileText size={12} /> Invoice
                    </button>
                  </div>
                </div>

                <div className="p-5">
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-14 rounded-lg bg-surface object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Qty: {item.quantity} × {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.status !== "CANCELLED" && (
                    <div className="mt-6 grid grid-cols-4 gap-2">
                      {STEPS.map((label, idx) => {
                        const reached = idx + 1 <= meta.step;
                        return (
                          <div key={label} className="text-center">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached ? "bg-green-500" : "bg-slate-200"
                              }`}
                            />
                            <p
                              className={`mt-1.5 text-[11px] font-medium ${
                                reached ? "text-green-700" : "text-slate-400"
                              }`}
                            >
                              {label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <p className="mt-4 text-xs text-slate-500">
                    Delivering to: {order.customer.address} · Payment:{" "}
                    {order.paymentMethod === "ONLINE_DEMO"
                      ? "Card / UPI (Demo)"
                      : "Cash on Delivery"}
                    {order.couponCode ? ` · Coupon: ${order.couponCode}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}
    </main>
  );
}
