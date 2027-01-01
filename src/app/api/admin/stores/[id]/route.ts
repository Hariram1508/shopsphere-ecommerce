import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import Store from "@/models/Store";
import User from "@/models/User";

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isValidObjectId(context.params.id)) {
    return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
  }

  try {
    await connectDB();
    const admin = await User.findById(session.userId).select("role").lean();
    if ((admin as { role?: string } | null)?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const store = await Store.findById(context.params.id);
    if (!store) {
      return NextResponse.json({ error: "Store not found." }, { status: 404 });
    }

    if (["pending", "approved", "rejected"].includes(body?.status)) {
      store.status = body.status;
      if (body.status === "approved") {
        store.isActive = true;
        await User.findByIdAndUpdate(store.userId, { role: "seller" });
      }
    }
    if (typeof body?.isActive === "boolean") {
      store.isActive = body.isActive;
    }

    await store.save();
    return NextResponse.json({ store });
  } catch (error) {
    console.error("Admin update store error:", error);
    return NextResponse.json({ error: "Unable to update store." }, { status: 500 });
  }
}
