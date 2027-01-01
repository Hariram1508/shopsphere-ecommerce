import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { buildLast7DaysAnalytics } from "@/lib/validators";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Store from "@/models/Store";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("role").lean();
    if ((user as { role?: string } | null)?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const [productsCount, stores, orders, usersCount] = await Promise.all([
      Product.countDocuments(),
      Store.find().lean(),
      Order.find().sort({ createdAt: -1 }).lean(),
      User.countDocuments(),
    ]);

    const typedOrders = orders as unknown as Array<{ total: number; status: string; createdAt: Date }>;
    const typedStores = stores as unknown as Array<{ status: string; isActive: boolean }>;

    const totalRevenue = typedOrders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.total ?? 0), 0);

    return NextResponse.json({
      stats: {
        totalProducts: productsCount,
        totalRevenue,
        totalOrders: typedOrders.length,
        totalStores: typedStores.filter((s) => s.status === "approved").length,
        pendingStores: typedStores.filter((s) => s.status === "pending").length,
        totalUsers: usersCount,
      },
      analytics: buildLast7DaysAnalytics(typedOrders),
      recentOrders: orders.slice(0, 6),
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json(
      { error: "Unable to load admin dashboard." },
      { status: 500 }
    );
  }
}
