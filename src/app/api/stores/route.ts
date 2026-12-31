import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import { storeApplicationSchema } from "@/lib/validators";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ store: null }, { status: 401 });
  }
  try {
    await connectDB();
    const store = await Store.findOne({ userId: session.userId }).lean();
    return NextResponse.json({
      store: store ? JSON.parse(JSON.stringify(store)) : null,
    });
  } catch {
    return NextResponse.json({ store: null });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in first to create your store." },
      { status: 401 }
    );
  }

  try {
    const raw = await request.json();
    const parsed = storeApplicationSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid store details." },
        { status: 400 }
      );
    }

    await connectDB();

    const existingForUser = await Store.findOne({ userId: session.userId }).lean();
    if (existingForUser) {
      return NextResponse.json(
        { error: "You have already submitted a store application." },
        { status: 409 }
      );
    }

    const usernameTaken = await Store.findOne({
      username: parsed.data.username,
    }).lean();
    if (usernameTaken) {
      return NextResponse.json(
        { error: "That store username is already taken. Try another." },
        { status: 409 }
      );
    }

    const created = await Store.create({
      userId: session.userId,
      ...parsed.data,
      logo: parsed.data.logo || "/images/prod-earbuds.jpg",
      status: "pending",
      isActive: true,
    });

    return NextResponse.json(
      {
        message: "Application submitted! Waiting for admin approval.",
        store: JSON.parse(JSON.stringify(created)),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/stores error:", error);
    return NextResponse.json(
      { error: "Unable to submit store application." },
      { status: 500 }
    );
  }
}
