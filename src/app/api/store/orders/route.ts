import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import Order from "@/models/Order";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  try {
    await connectDB();
    const store =
      session.role === "admin"
        ? await Store.findOne({ status: "approved" }).select("_id").lean()
        : await Store.findOne({ userId: session.userId, status: "approved" })
            .select("_id")
            .lean();
    if (!store) {
      return NextResponse.json({ orders: [] });
    }
    const orders = await Order.find({
      storeId: (store as unknown as { _id: string })._id,
    })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders: JSON.parse(JSON.stringify(orders)) });
  } catch (error) {
    console.error("GET /api/store/orders error:", error);
    return NextResponse.json(
      { error: "Unable to load store orders." },
      { status: 500 }
    );
  }
}
