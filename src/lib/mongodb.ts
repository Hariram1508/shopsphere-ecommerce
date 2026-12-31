import mongoose from "mongoose";

type Cached = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: Cached | undefined;
}

const cache =
  global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

export async function connectDB() {
  const mongodbUri = process.env.MONGODB_URI;
  if (!mongodbUri) {
    throw new Error("Please add MONGODB_URI to .env.local");
  }
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    // Reuse a single cached Mongoose connection across Next.js route invocations
    // and fail fast when commands run without an active connection.
    cache.promise = mongoose.connect(mongodbUri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}
