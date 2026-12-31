import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Store from "@/models/Store";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null, store: null });
  }
  try {
    await connectDB();
    const userDoc = await User.findById(session.userId)
      .select("name email role isPlusMember avatar")
      .lean();
    if (!userDoc) {
      return NextResponse.json({ user: null, store: null });
    }
    const storeDoc = await Store.findOne({ userId: session.userId })
      .select("name username status isActive logo")
      .lean();
    const user = userDoc as unknown as {
      _id: string;
      name: string;
      email: string;
      role: string;
      isPlusMember: boolean;
      avatar?: string;
    };
    return NextResponse.json({
      user: {
        userId: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isPlusMember: Boolean(user.isPlusMember),
        avatar: user.avatar || "",
      },
      store: storeDoc ? JSON.parse(JSON.stringify(storeDoc)) : null,
    });
  } catch {
    return NextResponse.json({ user: session, store: null });
  }
}
