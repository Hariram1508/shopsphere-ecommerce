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
    const isAdmin = (user as { role?: string } | null)?.role === "admin";
    const store = await Store.findOne({ userId: session.userId }).lean();
    const typedStore = store as {
      _id: unknown;
      name: string;
      username: string;
      status: string;
      isActive: boolean;
      logo: string;
    } | null;

    if (!isAdmin && (!typedStore || typedStore.status !== "approved")) {
      return NextResponse.json(
        { error: "Approved seller store required." },
        { status: 403 }
      );
    }

    const matchFilter = typedStore
      ? { storeId: typedStore._id }
      : {};

    const [products, orders] = await Promise.all([
      Product.find(matchFilter).select("name category stock inStock image price ratingAvg ratingCount").lean(),
      Order.find(matchFilter).sort({ createdAt: -1 }).lean(),
    ]);

    const typedOrders = orders as unknown as Array<{
      _id: unknown;
      orderNumber: string;
      total: number;
      status: string;
      createdAt: Date;
      customer: { name: string; email: string };
      items: unknown[];
    }>;
    const typedProducts = products as unknown as Array<{
      _id: unknown;
      name: string;
      category: string;
      stock: number;
      inStock?: boolean;
      image: string;
      price: number;
      ratingAvg?: number;
    }>;

    const lowStockProducts = typedProducts
      .filter((p) => Number(p.stock ?? 0) <= 5 || p.inStock === false)
      .sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0))
      .slice(0, 6);

    const totalEarnings = typedOrders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.total ?? 0), 0);
    const avgRating =
      typedProducts.length > 0
        ? Math.round(
            (typedProducts.reduce((s, p) => s + Number(p.ratingAvg ?? 4.7), 0) /
              typedProducts.length) *
              10
          ) / 10
        : 0;

    return NextResponse.json({
      store: typedStore,
      stats: {
        totalProducts: products.length,
        totalOrders: typedOrders.length,
        totalEarnings,
        avgRating,
      },
      analytics: buildLast7DaysAnalytics(typedOrders),
      recentOrders: typedOrders.slice(0, 6),
      lowStockProducts,
    });
  } catch (error) {
    console.error("Store dashboard error:", error);
    return NextResponse.json(
      { error: "Unable to load store dashboard." },
      { status: 500 }
    );
  }
}
