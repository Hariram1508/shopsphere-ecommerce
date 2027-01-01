import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  buildSessionCookieOptions,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { isValidEmail } from "@/lib/validators";
import User from "@/models/User";
import Store from "@/models/Store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!isValidEmail(email) || !password) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const store = await Store.findOne({ userId: user._id })
      .select("name username status isActive logo")
      .lean();
    const typedStore = store as unknown as {
      _id: unknown;
      name: string;
      username: string;
      status: string;
      isActive: boolean;
      logo: string;
    } | null;

    const token = createSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isPlusMember: Boolean(user.isPlusMember),
        store: typedStore
          ? {
              _id: String(typedStore._id),
              name: typedStore.name,
              username: typedStore.username,
              status: typedStore.status,
              isActive: Boolean(typedStore.isActive),
              logo: typedStore.logo,
            }
          : null,
      },
    });
    response.cookies.set({ ...buildSessionCookieOptions(), value: token });
    return response;
  } catch (error) {
    console.error("Login error:", error);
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
          : "Unable to sign in right now. Check server logs and environment variables.",
      },
      { status: 503 }
    );
  }
}
