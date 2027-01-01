import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import User from "@/models/User";

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!isValidObjectId(context.params.id)) {
    return NextResponse.json({ error: "Invalid coupon ID." }, { status: 400 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("role").lean();
    if ((user as { role?: string } | null)?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    await Coupon.findByIdAndDelete(context.params.id);
    return NextResponse.json({ message: "Coupon deleted." });
  } catch {
    return NextResponse.json({ error: "Unable to delete coupon." }, { status: 500 });
  }
}
