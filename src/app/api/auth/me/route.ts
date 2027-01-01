import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Store from "@/models/Store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ user: null, addresses: [] });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId)
      .select("name email role isPlusMember addresses")
      .lean();
    if (!user) {
      return NextResponse.json({ user: null, addresses: [] });
    }
    const typedUser = user as unknown as {
      _id: unknown;
      name: string;
      email: string;
      role: "customer" | "seller" | "admin";
      isPlusMember?: boolean;
      addresses?: unknown[];
    };
    const store = await Store.findOne({ userId: typedUser._id })
      .select("name username status isActive logo")
      .lean();
    const typedStore = store as unknown as {
      _id: unknown;
      name: string;
      username: string;
      status: string;
      isActive: boolean;
      logo: string;
    } | null;

    return NextResponse.json({
      user: {
        id: String(typedUser._id),
        name: typedUser.name,
        email: typedUser.email,
        role: typedUser.role,
        isPlusMember: Boolean(typedUser.isPlusMember),
        store: typedStore
          ? {
              _id: String(typedStore._id),
              name: typedStore.name,
              username: typedStore.username,
              status: typedStore.status,
              isActive: Boolean(typedStore.isActive),
              logo: typedStore.logo,
            }
          : null,
      },
      addresses: typedUser.addresses ?? [],
    });
  } catch {
    return NextResponse.json({
      user: {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
        isPlusMember: false,
        store: null,
      },
      addresses: [],
    });
  }
}
