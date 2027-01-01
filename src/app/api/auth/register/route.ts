import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  buildSessionCookieOptions,
  createSessionToken,
  hashPassword,
} from "@/lib/auth";
import { isValidEmail } from "@/lib/validators";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role: "customer",
      isPlusMember: false,
    });

    const token = createSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          isPlusMember: false,
          store: null,
        },
      },
      { status: 201 }
    );
    response.cookies.set(token ? { ...buildSessionCookieOptions(), value: token } : { ...buildSessionCookieOptions(0), value: "" });
    return response;
  } catch (error) {
    console.error("Register error:", error);
    const errMsg = error instanceof Error ? error.message : "";
    const isMissingAuthSecret = /AUTH_SECRET/i.test(errMsg);
    const isMissingMongoUri = /Please add MONGODB_URI/i.test(errMsg);
    const isAuthError = /bad auth|authentication failed/i.test(errMsg);
    const isDbUnreachable =
      error instanceof Error &&
      (error.name === "MongooseServerSelectionError" ||
        /server selection|whitelist|ECONNREFUSED|ENOTFOUND/i.test(errMsg));
    return NextResponse.json(
      {
        error: isMissingAuthSecret
          ? "Server configuration error: AUTH_SECRET (16+ chars) is missing in your deployment environment variables."
          : isMissingMongoUri
          ? "Server configuration error: MONGODB_URI is missing in your deployment environment variables."
          : isAuthError
          ? "MongoDB authentication failed. Check your username/password in MONGODB_URI (remove any < > angle brackets) and URL-encode special characters."
          : isDbUnreachable
          ? "Cannot reach MongoDB Atlas. Allow Vercel access (0.0.0.0/0 for dynamic serverless IPs) under Network Access in Atlas and confirm the cluster is active."
          : "Unable to create account right now. Check server logs and environment variables.",
      },
      { status: 503 }
    );
  }
}
