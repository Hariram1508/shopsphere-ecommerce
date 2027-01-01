import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { isValidEmail } from "@/lib/validators";
import Newsletter from "@/models/Newsletter";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      await Newsletter.findOneAndUpdate(
        { email },
        { email },
        { upsert: true, new: true }
      );
    } catch {
      return NextResponse.json({
        message: "Subscribed! (Demo mode — connect MongoDB to persist subscribers.)",
        demo: true,
      });
    }

    return NextResponse.json(
      { message: "Thanks for subscribing! Watch your inbox for exclusive drops." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process subscription." },
      { status: 500 }
    );
  }
}
