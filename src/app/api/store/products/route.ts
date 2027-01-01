import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Store from "@/models/Store";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("role").lean();
    const isAdmin = (user as { role?: string } | null)?.role === "admin";
    const store = await Store.findOne({ userId: session.userId }).lean();
    const typedStore = store as { _id: unknown; status: string } | null;

    if (!isAdmin && (!typedStore || typedStore.status !== "approved")) {
      return NextResponse.json(
        { error: "Approved seller store required." },
        { status: 403 }
      );
    }

    const filter = typedStore ? { storeId: typedStore._id } : {};
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Store products error:", error);
    return NextResponse.json(
      { error: "Unable to load store products." },
      { status: 500 }
    );
  }
}
