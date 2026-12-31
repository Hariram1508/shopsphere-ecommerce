import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { addressSchema } from "@/lib/validators";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ addresses: [] });
  }
  try {
    await connectDB();
    const user = await User.findById(session.userId).select("addresses").lean();
    const addresses = (user as { addresses?: unknown[] } | null)?.addresses ?? [];
    return NextResponse.json({
      addresses: JSON.parse(JSON.stringify(addresses)),
    });
  } catch {
    return NextResponse.json({ addresses: [] });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  try {
    const raw = await request.json();
    const parsed = addressSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid address" },
        { status: 400 }
      );
    }
    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    if ((user.addresses?.length ?? 0) >= 10) {
      return NextResponse.json(
        { error: "Maximum of 10 saved addresses reached." },
        { status: 400 }
      );
    }
    user.addresses.push(parsed.data);
    await user.save();
    return NextResponse.json(
      { addresses: JSON.parse(JSON.stringify(user.addresses)) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Save address error:", error);
    return NextResponse.json(
      { error: "Unable to save address." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address ID required." }, { status: 400 });
  }
  try {
    await connectDB();
    await User.findByIdAndUpdate(session.userId, {
      $pull: { addresses: { _id: id } },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to remove address." },
      { status: 500 }
    );
  }
}
