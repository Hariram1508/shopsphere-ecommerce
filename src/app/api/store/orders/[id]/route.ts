import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import Order from "@/models/Order";
import { isValidObjectId } from "@/lib/format";
import { orderStatusSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  if (!isValidObjectId(params.id)) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }
  try {
    const raw = await request.json();
    const parsed = orderStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (session.role !== "admin") {
      const store = await Store.findOne({ userId: session.userId, status: "approved" })
        .select("_id")
        .lean();
      if (!store || String(order.storeId) !== String((store as { _id: unknown })._id)) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
    }

    order.status = parsed.data.status;
    if (parsed.data.status === "DELIVERED") {
      order.isPaid = true;
    }
    await order.save();

    return NextResponse.json({ order: JSON.parse(JSON.stringify(order)) });
  } catch (error) {
    console.error("PATCH /api/store/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 }
    );
  }
}
