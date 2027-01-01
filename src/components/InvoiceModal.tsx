"use client";

import { Printer, X } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { ORDER_STATUS_META, formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/types";

export default function InvoiceModal({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const meta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.ORDER_PLACED;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice for order ${order.orderNumber}`}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8 print:max-h-none print:rounded-none print:shadow-none">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <BrandLogo href="" size="sm" />
            <p className="mt-2 text-xs text-slate-500">
              Tax / Order Invoice · {order.storeName || "ShopSphere Official"}
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-green px-4 py-2 text-xs"
            >
              <Printer size={14} /> Print / Save PDF
            </button>
            <button
              type="button"
              aria-label="Close invoice"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Billed &amp; Shipped To
            </p>
            <p className="mt-1 font-semibold text-slate-800">
              {order.customer.name}
            </p>
            <p className="text-xs text-slate-600">{order.customer.email}</p>
            {order.customer.phone && (
              <p className="text-xs text-slate-600">{order.customer.phone}</p>
            )}
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {order.customer.address}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Invoice Details
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {order.orderNumber}
            </p>
            <p className="text-xs text-slate-600">
              Date: {formatDate(order.createdAt)}
            </p>
            <p className="text-xs text-slate-600">
              Payment:{" "}
              {order.paymentMethod === "ONLINE_DEMO"
                ? "Card / UPI (Demo)"
                : "Cash on Delivery"}
            </p>
            <span
              className={`mt-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}
            >
              {meta.label}
            </span>
          </div>
        </div>

        <div className="mt-7 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5">Item</th>
                <th className="px-3 py-2.5 text-center">Qty</th>
                <th className="px-3 py-2.5 text-right">Unit Price</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-3 text-right text-slate-600">
                    {formatPrice(item.price)}
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-slate-800">
                    {formatPrice(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 ml-auto max-w-xs space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-semibold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <p className="mt-8 border-t border-slate-100 pt-4 text-center text-[11px] text-slate-400">
          Thank you for shopping with ShopSphere! This is a computer-generated order summary.
        </p>
      </div>
    </div>
  );
}
