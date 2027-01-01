"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatPrice,
} from "@/lib/format";
import type { Address, PaymentMethod } from "@/types";

export default function CartPage() {
  const router = useRouter();
  const { user, addresses, refreshAuth } = useAuth();
  const { items, total, mrpTotal, changeQty, removeFromCart, clearCart } = useCart();
  const { showToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discount: number;
    amount: number;
  } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const [selectedAddressIdx, setSelectedAddressIdx] = useState<number>(-1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    orderIds: string[];
    message: string;
    demo?: boolean;
  } | null>(null);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name);
      if (!email) setEmail(user.email);
    }
    if (addresses.length > 0 && selectedAddressIdx === -1) {
      const first = addresses[0];
      setSelectedAddressIdx(0);
      applyAddress(first);
    }
  }, [user, addresses]); // eslint-disable-line react-hooks/exhaustive-deps

  function applyAddress(addr: Address) {
    setName(addr.name);
    setEmail(addr.email);
    setPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setState(addr.state);
    setZip(addr.zip);
  }

  const discountAmount = appliedCoupon
    ? Math.round((total * appliedCoupon.discount) / 100)
    : 0;
  const afterDiscount = Math.max(0, total - discountAmount);
  const shippingFee =
    user?.isPlusMember || afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0
      ? 0
      : STANDARD_SHIPPING_FEE;
  const grandTotal = afterDiscount + shippingFee;
  const totalSavings = Math.max(0, mrpTotal - total) + discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: total }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid coupon code.");
      setAppliedCoupon({
        code: data.coupon.code,
        description: data.coupon.description,
        discount: data.coupon.discount,
        amount: data.discountAmount,
      });
      setCouponInput("");
      showToast(`Coupon ${data.coupon.code} applied!`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not apply coupon.", "error");
    } finally {
      setCouponBusy(false);
    }
  };

  const handlePlaceOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (items.length === 0) return;

    setBusy(true);
    try {
      if (user && saveAddress && selectedAddressIdx === -1) {
        await fetch("/api/user/address", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: "Saved",
            name,
            email,
            phone,
            street,
            city,
            state,
            zip,
            country: "India",
          }),
        }).then(() => refreshAuth());
      }

      const fullAddress = `${street}, ${city}, ${state} ${zip}, India`;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, email, phone, address: fullAddress },
          address: {
            label: "Delivery",
            name,
            email,
            phone,
            street,
            city,
            state,
            zip,
            country: "India",
          },
          items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
          couponCode: appliedCoupon?.code || "",
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to place order.");

      clearCart();
      setConfirmation({
        orderIds: data.orderIds ?? [data.orderId],
        message: data.message,
        demo: data.demo,
      });
      showToast("Order placed successfully!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Checkout failed.", "error");
    } finally {
      setBusy(false);
    }
  };

  if (confirmation) {
    return (
      <main className="container-shell min-h-[65vh] py-16">
        <div className="mx-auto max-w-xl rounded-3xl border border-green-200 bg-green-50/50 p-8 text-center sm:p-10">
          <CheckCircle2 size={48} className="mx-auto text-green-600" />
          <h1 className="mt-4 text-2xl font-semibold text-slate-800">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-slate-600">{confirmation.message}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {confirmation.orderIds.map((id) => (
              <span
                key={id}
                className="rounded-full border border-green-200 bg-white px-4 py-1 text-xs font-semibold text-green-700"
              >
                {id}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {!confirmation.demo && (
              <button
                type="button"
                onClick={() => router.push("/orders")}
                className="btn-green"
              >
                Track My Orders
              </button>
            )}
            <Link href="/shop" className="btn-dark">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400">
          <ShoppingBag size={30} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-slate-800">
          Your cart is empty
        </h1>
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Explore our latest gadgets and workspace essentials to add items to your cart.
        </p>
        <Link href="/shop" className="btn-dark mt-6">
          Start Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container-shell min-h-[70vh] py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-medium text-slate-600 sm:text-3xl">
          My <span className="font-semibold text-slate-800">Cart</span>
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {items.reduce((n, i) => n + i.quantity, 0)} items ready for checkout ·{" "}
          <Link href="/shop" className="text-green-600 hover:underline">
            Add more
          </Link>
        </p>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid gap-8 lg:grid-cols-[1fr_380px]"
      >
        {/* Left: Cart Items + Delivery Address */}
        <div className="space-y-8">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Quantity</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-4 py-3.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <Link
                          href={`/product/${item._id}`}
                          className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item._id}`}
                            className="font-medium text-slate-800 hover:text-green-600"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {item.category} · {item.storeName || "ShopSphere"}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-slate-700">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="inline-flex items-center rounded-lg border border-slate-200">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => changeQty(item._id, item.quantity - 1)}
                          className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => changeQty(item._id, item.quantity + 1)}
                          className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-800">
                      {formatPrice(item.price * item.quantity)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item._id)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Delivery Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-green-600" />
              <h2 className="text-base font-semibold text-slate-800">
                Delivery Address
              </h2>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {addresses.map((addr, idx) => (
                  <button
                    key={addr._id ?? idx}
                    type="button"
                    onClick={() => {
                      setSelectedAddressIdx(idx);
                      applyAddress(addr);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                      selectedAddressIdx === idx
                        ? "border-green-500 bg-green-50 text-green-800"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <p className="font-semibold">{addr.label || "Saved"}</p>
                    <p className="max-w-44 truncate">
                      {addr.street}, {addr.city}
                    </p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressIdx(-1);
                    setStreet("");
                    setCity("");
                    setState("");
                    setZip("");
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                    selectedAddressIdx === -1
                      ? "border-slate-800 bg-slate-800 text-white"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  + New Address
                </button>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="field"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="field"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="field"
              />
              <input
                required
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="PIN code"
                className="field"
              />
              <input
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="House no, street, landmark"
                className="field sm:col-span-2"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="field"
              />
              <input
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
                className="field"
              />
            </div>

            {user && selectedAddressIdx === -1 && (
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-green-600"
                />
                Save this address to my account
              </label>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-slate-800">
            Payment Summary
          </h2>

          {/* Payment Method */}
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Payment Method
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-sm">
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`rounded-xl border px-3 py-2.5 font-medium transition ${
                  paymentMethod === "COD"
                    ? "border-slate-800 bg-slate-800 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                Cash on Delivery
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("ONLINE_DEMO")}
                className={`rounded-xl border px-3 py-2.5 font-medium transition ${
                  paymentMethod === "ONLINE_DEMO"
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                Card / UPI (Demo)
              </button>
            </div>
          </div>

          {/* Coupon */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Coupon Code
            </p>
            {appliedCoupon ? (
              <div className="mt-2.5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 text-xs text-green-800">
                <div className="flex items-center gap-2">
                  <Tag size={14} />
                  <div>
                    <p className="font-semibold">{appliedCoupon.code}</p>
                    <p>{appliedCoupon.discount}% discount applied</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Remove coupon"
                  onClick={() => setAppliedCoupon(null)}
                  className="rounded-full p-1 hover:bg-green-100"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div className="mt-2.5 flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="NEW20 or SAVE10"
                  className="field flex-1 uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponBusy}
                  className="btn-dark shrink-0 px-4"
                >
                  {couponBusy ? "..." : "Apply"}
                </button>
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-medium text-slate-800">
                {formatPrice(total)}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Coupon Discount</span>
                <span className="font-medium">-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className={shippingFee === 0 ? "font-medium text-green-600" : ""}>
                {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
              </span>
            </div>
            {totalSavings > 0 && (
              <p className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                You&apos;re saving {formatPrice(totalSavings)} on this order!
              </p>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
              <span>Total</span>
              <span>{formatPrice(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="btn-dark mt-6 w-full py-3.5 text-sm font-semibold"
          >
            {busy ? "Placing Order..." : `Place Order · ${formatPrice(grandTotal)}`}
          </button>
          <p className="mt-3 text-center text-[11px] text-slate-500">
            Prices, coupons &amp; stock are verified securely on our server.
          </p>
        </aside>
      </form>
    </main>
  );
}
