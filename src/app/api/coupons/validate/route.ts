import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { DEMO_COUPONS } from "@/lib/demo-data";
import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body?.code ?? "").trim().toUpperCase();
    const subtotal = Number(body?.subtotal ?? 0);

    if (!code) {
      return NextResponse.json(
        { error: "Please enter a coupon code." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(subtotal) || subtotal <= 0) {
      return NextResponse.json(
        { error: "Add items to your cart before applying a coupon." },
        { status: 400 }
      );
    }

    const session = getSession();
    let coupon: {
      code: string;
      description: string;
      discount: number;
      forNewUser: boolean;
      forMember: boolean;
      expiresAt: Date | string;
    } | null = null;
    let isPlusMember = false;
    let priorOrders = 0;

    try {
      await connectDB();
      coupon = await Coupon.findOne({ code }).lean() as typeof coupon;
      if (session) {
        const [user, count] = await Promise.all([
          User.findById(session.userId).select("isPlusMember").lean(),
          Order.countDocuments({ userId: session.userId }),
        ]);
        isPlusMember = Boolean((user as { isPlusMember?: boolean } | null)?.isPlusMember);
        priorOrders = count;
      }
    } catch {
      coupon = DEMO_COUPONS.find((c) => c.code === code) ?? null;
    }

    if (!coupon) {
      coupon = DEMO_COUPONS.find((c) => c.code === code) ?? null;
    }

    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid coupon code. Try NEW20 or SAVE10." },
        { status: 404 }
      );
    }

    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "This coupon has expired." },
        { status: 400 }
      );
    }
    if (coupon.forMember && !isPlusMember) {
      return NextResponse.json(
        { error: "This coupon is exclusively for ShopSphere Plus members." },
        { status: 403 }
      );
    }
    if (coupon.forNewUser && priorOrders > 0) {
      return NextResponse.json(
        { error: "This coupon is valid only on your first order." },
        { status: 400 }
      );
    }

    const discountAmount = Math.round((subtotal * coupon.discount) / 100);
    return NextResponse.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discount: coupon.discount,
      },
      discountAmount,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { error: "Unable to validate coupon." },
      { status: 500 }
    );
  }
}
