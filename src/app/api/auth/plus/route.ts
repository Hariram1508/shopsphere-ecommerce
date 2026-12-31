import { NextResponse } from "next/server";
import { createSessionToken, getSession, setSessionCookie } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import type { SessionUser } from "@/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to activate ShopSphere Plus." },
      { status: 401 }
    );
  }
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: "activate" | "cancel";
    };
    const isPlusMember = body.action !== "cancel";
    await connectDB();
    const updated = await User.findByIdAndUpdate(
      session.userId,
      { isPlusMember },
      { new: true }
    )
      .select("name email role isPlusMember avatar")
      .lean();
    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    const u = updated as unknown as {
      _id: string;
      name: string;
      email: string;
      role: SessionUser["role"];
      isPlusMember: boolean;
      avatar?: string;
    };
    const nextUser: SessionUser = {
      userId: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      isPlusMember: Boolean(u.isPlusMember),
      avatar: u.avatar || "",
    };
    const token = await createSessionToken(nextUser);
    setSessionCookie(token);
    return NextResponse.json({ user: nextUser });
  } catch (error) {
    console.error("Plus toggle error:", error);
    return NextResponse.json(
      { error: "Unable to update membership right now." },
      { status: 500 }
    );
  }
}
