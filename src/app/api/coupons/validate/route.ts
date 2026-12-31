import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string };
    const code = body.code?.trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { error: "Enter a coupon code." },
        { status: 400 }
      );
    }

    const session = await getSession();
    try {
      await connectDB();
      const coupon = await Coupon.findOne({ code }).lean();
      if (!coupon) {
        return NextResponse.json(
          { error: "Invalid coupon code." },
          { status: 404 }
        );
      }
      const c = coupon as unknown as {
        code: string;
        description: string;
        discountPercent: number;
        forNewUser: boolean;
        forMember: boolean;
        expiresAt: string | Date;
      };

      if (new Date(c.expiresAt).getTime() < Date.now()) {
        return NextResponse.json(
          { error: "This coupon has expired." },
          { status: 400 }
        );
      }

      if (c.forMember && !session?.isPlusMember) {
        return NextResponse.json(
          { error: "This coupon is exclusive to ShopSphere Plus members." },
          { status: 403 }
        );
      }

      if (c.forNewUser && session) {
        const orderCount = await Order.countDocuments({ userId: session.userId });
        if (orderCount > 0) {
          return NextResponse.json(
            { error: "This coupon is valid only for your first order." },
            { status: 403 }
          );
        }
      }

      return NextResponse.json({
        coupon: {
          code: c.code,
          description: c.description,
          discountPercent: c.discountPercent,
        },
      });
    } catch {
      // Allow known preview code if DB isn't connected yet.
      if (code === "FIRST20" || code === "SAVE10") {
        return NextResponse.json({
          coupon: {
            code,
            description:
              code === "FIRST20"
                ? "20% off your first order"
                : "10% off orders",
            discountPercent: code === "FIRST20" ? 20 : 10,
          },
        });
      }
      return NextResponse.json(
        { error: "Invalid coupon code." },
        { status: 404 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to validate coupon." },
      { status: 500 }
    );
  }
}
