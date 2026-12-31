import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import User from "@/models/User";
import { isValidObjectId } from "@/lib/format";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  if (!isValidObjectId(params.id)) {
    return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as {
      status?: "approved" | "rejected" | "pending";
      isActive?: boolean;
    };

    await connectDB();
    const store = await Store.findById(params.id);
    if (!store) {
      return NextResponse.json({ error: "Store not found." }, { status: 404 });
    }

    if (body.status && ["approved", "rejected", "pending"].includes(body.status)) {
      store.status = body.status;
      if (body.status === "approved") {
        store.isActive = true;
        // Promote applicant user to vendor role while preserving admin role.
        await User.findOneAndUpdate(
          { _id: store.userId, role: "customer" },
          { role: "vendor" }
        );
      }
    }
    if (typeof body.isActive === "boolean") {
      store.isActive = body.isActive;
    }

    await store.save();
    return NextResponse.json({ store: JSON.parse(JSON.stringify(store)) });
  } catch (error) {
    console.error("PATCH /api/admin/stores/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update store." },
      { status: 500 }
    );
  }
}
