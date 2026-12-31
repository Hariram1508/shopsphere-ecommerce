import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const status = new URL(request.url).searchParams.get("status");
  try {
    await connectDB();
    const filter = status ? { status } : {};
    const stores = await Store.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ stores: JSON.parse(JSON.stringify(stores)) });
  } catch (error) {
    console.error("GET /api/admin/stores error:", error);
    return NextResponse.json(
      { error: "Unable to load stores." },
      { status: 500 }
    );
  }
}
