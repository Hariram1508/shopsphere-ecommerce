import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import User from "@/models/User";

export const dynamic = "force-dynamic";

async function ensureAdmin() {
  const session = getSession();
  if (!session) return { error: "Authentication required.", status: 401 as const };
  await connectDB();
  const user = await User.findById(session.userId).select("role").lean();
  if ((user as { role?: string } | null)?.role !== "admin") {
    return { error: "Admin access required.", status: 403 as const };
  }
  return { ok: true as const };
}

export async function GET() {
  try {
    const auth = await ensureAdmin();
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ coupons });
  } catch {
    return NextResponse.json({ error: "Unable to load coupons." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await ensureAdmin();
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }
    const body = await request.json();
    const code = String(body?.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const description = String(body?.description ?? "").trim();
    const discount = Math.round(Number(body?.discount));
    const expiresAt = new Date(String(body?.expiresAt ?? ""));

    if (
      code.length < 3 ||
      description.length < 4 ||
      !Number.isFinite(discount) ||
      discount < 1 ||
      discount > 90 ||
      Number.isNaN(expiresAt.getTime())
    ) {
      return NextResponse.json(
        { error: "Provide valid code, description, discount (1–90%), and expiry date." },
        { status: 400 }
      );
    }

    const exists = await Coupon.findOne({ code }).lean();
    if (exists) {
      return NextResponse.json({ error: "Coupon code already exists." }, { status: 409 });
    }

    const coupon = await Coupon.create({
      code,
      description,
      discount,
      forNewUser: Boolean(body?.forNewUser),
      forMember: Boolean(body?.forMember),
      isPublic: body?.isPublic !== false,
      expiresAt,
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create coupon." }, { status: 500 });
  }
}
