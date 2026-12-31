import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import Product from "@/models/Product";
import Order from "@/models/Order";
import Review from "@/models/Review";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (session.role !== "vendor" && session.role !== "admin") {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }

  try {
    await connectDB();
    const store =
      session.role === "admin"
        ? await Store.findOne({ status: "approved" }).lean()
        : await Store.findOne({ userId: session.userId, status: "approved" }).lean();

    if (!store) {
      return NextResponse.json(
        { error: "No approved store found for your account." },
        { status: 404 }
      );
    }

    const s = store as unknown as {
      _id: string;
      name: string;
      username: string;
      logo?: string;
      isActive: boolean;
    };

    const [products, orders] = await Promise.all([
      Product.find({ storeId: s._id }).select("_id ratingAvg").lean(),
      Order.find({ storeId: s._id }).sort({ createdAt: -1 }).lean(),
    ]);

    const productIds = products.map((p) => (p as unknown as { _id: unknown })._id);
    const reviews = productIds.length
      ? await Review.find({ productId: { $in: productIds } })
          .sort({ createdAt: -1 })
          .limit(6)
          .lean()
      : [];

    const orderList = orders as unknown as Array<{
      _id: string;
      total: number;
      status: string;
      customer: { name: string };
      items: Array<{ name: string; quantity: number }>;
      createdAt: string;
    }>;

    const totalEarnings = orderList
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    const avgRating = products.length
      ? Math.round(
          (products.reduce(
            (sum, p) => sum + Number((p as { ratingAvg?: number }).ratingAvg ?? 0),
            0
          ) /
            products.length) *
            10
        ) / 10
      : 0;

    // Build 14-day series for Recharts.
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
      store: JSON.parse(JSON.stringify(s)),
      stats: {
        totalProducts: products.length,
        totalOrders: orderList.length,
        totalEarnings,
        avgRating,
      },
      series: Array.from(seriesMap.values()),
      recentOrders: JSON.parse(JSON.stringify(orderList.slice(0, 6))),
      recentReviews: JSON.parse(JSON.stringify(reviews)),
    });
  } catch (error) {
    console.error("GET /api/store/dashboard error:", error);
    return NextResponse.json(
      { error: "Unable to load store dashboard." },
      { status: 500 }
    );
  }
}
