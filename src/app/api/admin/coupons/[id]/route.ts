import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Coupon from "@/models/Coupon";
import { isValidObjectId } from "@/lib/format";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  if (!isValidObjectId(params.id)) {
    return NextResponse.json({ error: "Invalid coupon ID." }, { status: 400 });
  }
  try {
    await connectDB();
    await Coupon.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/coupons/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete coupon." },
      { status: 500 }
    );
  }
}
