import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: Request) {
  const session = getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to activate ShopSphere Plus." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const active = typeof body?.active === "boolean" ? body.active : true;
    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.userId,
      { isPlusMember: active },
      { new: true }
    ).select("name email role isPlusMember");
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    return NextResponse.json({
      message: active
        ? "ShopSphere Plus activated (demo mode)."
        : "ShopSphere Plus cancelled.",
      isPlusMember: Boolean(user.isPlusMember),
    });
  } catch (error) {
    console.error("Plus membership error:", error);
    return NextResponse.json(
      { error: "Unable to update membership right now." },
      { status: 500 }
    );
  }
}
