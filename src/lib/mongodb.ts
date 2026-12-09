import mongoose from "mongoose";

type Cached = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
declare global { var mongooseCache: Cached | undefined; }

const cache = global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

export async function connectDB() {
  const mongodbUri = process.env.MONGODB_URI;
  if (!mongodbUri) throw new Error("Please add MONGODB_URI to .env.local");
  if (cache.conn) return cache.conn;
  if (!cache.promise) cache.promise = mongoose.connect(mongodbUri);
  cache.conn = await cache.promise;
  return cache.conn;
}
