import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import { couponCreateSchema } from "@/lib/validators";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  try {
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ coupons: JSON.parse(JSON.stringify(coupons)) });
  } catch (error) {
    console.error("GET /api/admin/coupons error:", error);
    return NextResponse.json(
      { error: "Unable to load coupons." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  try {
    const raw = await request.json();
    const parsed = couponCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid coupon." },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Coupon.findOne({ code: parsed.data.code }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "A coupon with this code already exists." },
        { status: 409 }
      );
    }

    const coupon = await Coupon.create({
      ...parsed.data,
      expiresAt: new Date(parsed.data.expiresAt),
    });

    return NextResponse.json(
      { coupon: JSON.parse(JSON.stringify(coupon)) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/coupons error:", error);
    return NextResponse.json(
      { error: "Unable to create coupon." },
      { status: 500 }
    );
  }
}
