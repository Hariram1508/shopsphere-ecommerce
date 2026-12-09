import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customer, items, total } = body;
    if (!customer?.name || !customer?.email || !customer?.address || !Array.isArray(items) || items.length === 0 || !Number.isFinite(total) || total <= 0)
      return NextResponse.json({ error: "Please provide valid customer and order details." }, { status: 400 });
    await connectDB();
    const order = await Order.create({ customer, items, total });
    return NextResponse.json({ message: "Order placed", orderId: order._id }, { status: 201 });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Unable to place order." }, { status: 500 }); }
}
