import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { isValidEmail } from "@/lib/validators";
import User from "@/models/User";

export async function POST(request: Request) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in to save an address." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const label = String(body?.label ?? "Home").trim().slice(0, 30);
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? session.email).trim().toLowerCase();
    const phone = String(body?.phone ?? "").trim();
    const street = String(body?.street ?? "").trim();
    const city = String(body?.city ?? "").trim();
    const state = String(body?.state ?? "").trim();
    const zip = String(body?.zip ?? "").trim();
    const country = String(body?.country ?? "India").trim();

    if (
      name.length < 2 ||
      !isValidEmail(email) ||
      phone.length < 8 ||
      street.length < 4 ||
      city.length < 2 ||
      state.length < 2 ||
      zip.length < 4
    ) {
      return NextResponse.json(
        { error: "Please fill out all required delivery address fields." },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    if (user.addresses.length >= 10) {
      return NextResponse.json(
        { error: "You can save up to 10 addresses." },
        { status: 400 }
      );
    }

    user.addresses.push({ label, name, email, phone, street, city, state, zip, country });
    await user.save();

    return NextResponse.json({ addresses: user.addresses }, { status: 201 });
  } catch (error) {
    console.error("Address save error:", error);
    return NextResponse.json(
      { error: "Unable to save address right now." },
      { status: 500 }
    );
  }
}
