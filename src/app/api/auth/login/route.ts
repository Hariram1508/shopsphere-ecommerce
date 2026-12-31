import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import type { SessionUser } from "@/types";

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    await connectDB();

    const found = await User.findOne({ email: email.toLowerCase() }).lean();
    if (!found || typeof (found as { passwordHash?: string }).passwordHash !== "string") {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const doc = found as unknown as {
      _id: string;
      name: string;
      email: string;
      passwordHash: string;
      role: SessionUser["role"];
      isPlusMember: boolean;
      avatar?: string;
    };

    const valid = await bcrypt.compare(password, doc.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user: SessionUser = {
      userId: String(doc._id),
      name: doc.name,
      email: doc.email,
      role: doc.role,
      isPlusMember: Boolean(doc.isPlusMember),
      avatar: doc.avatar || "",
    };

    const token = await createSessionToken(user);
    setSessionCookie(token);

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in. Check MongoDB connection." },
      { status: 500 }
    );
  }
}
