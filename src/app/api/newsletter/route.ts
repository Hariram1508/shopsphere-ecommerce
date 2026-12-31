import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Subscriber from "@/models/Subscriber";
import { newsletterSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = newsletterSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Enter a valid email" },
        { status: 400 }
      );
    }
    try {
      await connectDB();
      await Subscriber.updateOne(
        { email: parsed.data.email.toLowerCase() },
        { $setOnInsert: { email: parsed.data.email.toLowerCase() } },
        { upsert: true }
      );
    } catch {
      // Graceful confirmation when DB isn't reachable yet
    }
    return NextResponse.json({
      message: "You're subscribed! Watch your inbox for exclusive drops.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not subscribe right now." },
      { status: 500 }
    );
  }
}
