import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
export async function GET() {
  try { await connectDB(); const products = await Product.find().sort({ createdAt: -1 }).lean(); return NextResponse.json(products); }
  catch (error) { console.error(error); return NextResponse.json({ error: "Unable to fetch products. Check database connection." }, { status: 500 }); }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.description || !body.category || !body.image || Number(body.price) < 0) return NextResponse.json({ error: "Please provide valid product details." }, { status: 400 });
    await connectDB(); const product = await Product.create({ ...body, price: Number(body.price), stock: Number(body.stock ?? 0) });
    return NextResponse.json(product, { status: 201 });
  } catch (error) { console.error(error); return NextResponse.json({ error: "Unable to create product." }, { status: 500 }); }
}
