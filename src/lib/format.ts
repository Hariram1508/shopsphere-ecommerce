import type { OrderStatus } from "@/types";

export const STORE_NAME = process.env.NEXT_PUBLIC_STORE_NAME || "ShopSphere";

export const FREE_SHIPPING_THRESHOLD = 499;
export const STANDARD_SHIPPING_FEE = 49;

export const PRODUCT_CATEGORIES = [
  "Headphones",
  "Speakers",
  "Watch",
  "Earbuds",
  "Keyboard",
  "Mouse",
  "Smart Home",
  "Lighting",
  "Footwear",
  "Backpacks",
  "Kitchen",
  "Accessories",
] as const;

export const IMAGE_PRESETS = [
  { label: "Wireless Headphones", url: "/images/prod-headphones.png" },
  { label: "Smart Speaker", url: "/images/prod-speaker.png" },
  { label: "Mechanical Keyboard", url: "/images/prod-keyboard.png" },
  { label: "Wireless Mouse", url: "/images/prod-mouse.png" },
  { label: "Security Camera", url: "/images/prod-camera.png" },
  { label: "LED Desk Lamp", url: "/images/prod-lamp.png" },
  { label: "Running Sneakers", url: "/images/prod-sneakers.png" },
  { label: "Everyday Backpack", url: "/images/prod-backpack.png" },
  { label: "Ceramic Coffee Set", url: "/images/prod-coffee.png" },
  { label: "Wireless Earbuds", url: "/images/promo-earbuds.png" },
  { label: "Smart Watch", url: "/images/promo-watch.png" },
] as const;

export function formatPrice(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return `₹${Math.round(safe).toLocaleString("en-IN")}`;
}

export function getDiscountPercent(price: number, mrp?: number): number {
  if (!mrp || mrp <= price || mrp <= 0) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function formatDate(value?: string | Date): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function slugifyUsername(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; color: string; step: number }
> = {
  ORDER_PLACED: {
    label: "Order Placed",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    step: 1,
  },
  PROCESSING: {
    label: "Processing",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    step: 2,
  },
  SHIPPED: {
    label: "Shipped",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    step: 3,
  },
  DELIVERED: {
    label: "Delivered",
    color: "bg-green-50 text-green-700 border-green-200",
    step: 4,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-red-50 text-red-700 border-red-200",
    step: 0,
  },
};

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
