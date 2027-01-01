import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  try {
    await connectDB();
    const user = await User.findById(session.userId).select("role").lean();
    if ((user as { role?: string } | null)?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const filter = status ? { status } : {};
    const stores = await Store.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ stores });
  } catch (error) {
    console.error("Admin stores error:", error);
    return NextResponse.json({ error: "Unable to load stores." }, { status: 500 });
  }
}
