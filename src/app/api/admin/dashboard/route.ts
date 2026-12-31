import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import Store from "@/models/Store";
import User from "@/models/User";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  try {
    await connectDB();
    const [productsCount, orders, activeStores, pendingStores, usersCount] =
      await Promise.all([
        Product.countDocuments(),
        Order.find().select("total status createdAt").sort({ createdAt: -1 }).lean(),
        Store.countDocuments({ status: "approved", isActive: true }),
        Store.countDocuments({ status: "pending" }),
        User.countDocuments(),
      ]);

    const orderList = orders as unknown as Array<{
      total: number;
      status: string;
      createdAt: string;
    }>;

    const totalRevenue = orderList
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    const seriesMap = new Map<string, { date: string; orders: number; revenue: number }>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      seriesMap.set(key, { date: label, orders: 0, revenue: 0 });
    }
    for (const o of orderList) {
      if (o.status === "CANCELLED") continue;
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      const bucket = seriesMap.get(key);
      if (bucket) {
        bucket.orders += 1;
        bucket.revenue += Number(o.total || 0);
      }
    }

    return NextResponse.json({
      stats: {
        totalProducts: productsCount,
        totalOrders: orderList.length,
        totalRevenue,
        activeStores,
        pendingStores,
        totalUsers: usersCount,
      },
      series: Array.from(seriesMap.values()),
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json(
      { error: "Unable to load admin dashboard." },
      { status: 500 }
    );
  }
}
