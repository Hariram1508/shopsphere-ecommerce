import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPublicStores } from "@/lib/catalog";
import { slugifyUsername } from "@/lib/format";
import { connectDB } from "@/lib/mongodb";
import { isSafeImageUrl, isValidEmail } from "@/lib/validators";
import Store from "@/models/Store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  const publicStores = await getPublicStores();

  if (!session) {
    return NextResponse.json({ stores: publicStores, myStore: null });
  }

  try {
    await connectDB();
    const myStore = await Store.findOne({ userId: session.userId }).lean();
    return NextResponse.json({ stores: publicStores, myStore: myStore ?? null });
  } catch {
    return NextResponse.json({ stores: publicStores, myStore: null });
  }
}

export async function POST(request: Request) {
  const session = getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to apply for a seller store." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const username = slugifyUsername(String(body?.username ?? name));
    const description = String(body?.description ?? "").trim();
    const email = String(body?.email ?? session.email).trim().toLowerCase();
    const contact = String(body?.contact ?? "").trim();
    const address = String(body?.address ?? "").trim();
    const logo = String(body?.logo ?? "/images/prod-speaker.jpg").trim();

    if (
      name.length < 2 ||
      username.length < 3 ||
      description.length < 10 ||
      !isValidEmail(email) ||
      contact.length < 8 ||
      address.length < 8 ||
      !isSafeImageUrl(logo)
    ) {
      return NextResponse.json(
        { error: "Please fill out all store details accurately." },
        { status: 400 }
      );
    }

    await connectDB();
    const existingOwner = await Store.findOne({ userId: session.userId }).lean();
    if (existingOwner) {
      return NextResponse.json(
        { error: "You have already submitted a store application." },
        { status: 409 }
      );
    }
    const existingHandle = await Store.findOne({ username }).lean();
    if (existingHandle) {
      return NextResponse.json(
        { error: "That store username is already taken. Try another one." },
        { status: 409 }
      );
    }

    const store = await Store.create({
      userId: session.userId,
      name,
      username,
      description,
      email,
      contact,
      address,
      logo,
      status: "pending",
      isActive: true,
    });

    return NextResponse.json({ store }, { status: 201 });
  } catch (error) {
    console.error("Create store error:", error);
    return NextResponse.json(
      { error: "Unable to submit store application right now." },
      { status: 500 }
    );
  }
}
