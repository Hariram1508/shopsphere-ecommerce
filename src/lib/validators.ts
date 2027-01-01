import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/lib/format";

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/images/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function calculateShipping(
  subtotalAfterDiscount: number,
  isPlusMember = false
): number {
  if (isPlusMember) return 0;
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD
    ? 0
    : STANDARD_SHIPPING_FEE;
}

export function buildLast7DaysAnalytics(
  orders: Array<{ createdAt?: Date | string; total?: number; status?: string }>
) {
  const points: Array<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
  }> = [];

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-IN", { weekday: "short" });
    points.push({ date: key, label, revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    if (!order.createdAt || order.status === "CANCELLED") continue;
    const key = new Date(order.createdAt).toISOString().slice(0, 10);
    const bucket = points.find((p) => p.date === key);
    if (bucket) {
      bucket.revenue += Number(order.total ?? 0);
      bucket.orders += 1;
    }
  }

  return points;
}
