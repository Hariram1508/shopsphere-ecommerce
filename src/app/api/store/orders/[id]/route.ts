import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import Order from "@/models/Order";
import Store from "@/models/Store";
import User from "@/models/User";

const ALLOWED_STATUSES = [
  "ORDER_PLACED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isValidObjectId(context.params.id)) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const status = String(body?.status ?? "").trim();
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    await connectDB();
    const [order, user, store] = await Promise.all([
      Order.findById(context.params.id),
      User.findById(session.userId).select("role").lean(),
      Store.findOne({ userId: session.userId }).select("_id").lean(),
    ]);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const isAdmin = (user as { role?: string } | null)?.role === "admin";
    const ownsStore =
      store &&
      order.storeId &&
      String(order.storeId) === String((store as { _id: unknown })._id);

    if (!isAdmin && !ownsStore) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    order.status = status;
    if (status === "DELIVERED") order.isPaid = true;
    await order.save();

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 }
    );
  }
}
