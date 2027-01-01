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
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }
  if (!cache.promise) {
    // Next.js App Router API routes run in serverless/short-lived contexts:
    // fail fast when Atlas is unreachable so public pages can fall back gracefully.
    cache.promise = mongoose
      .connect(mongodbUri, {
        maxPoolSize: 5,
        minPoolSize: 0,
        serverSelectionTimeoutMS: 6000,
        socketTimeoutMS: 15000,
      })
      .catch((error) => {
        cache.promise = null;
        throw error;
      });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}

export function isValidObjectId(value: string): boolean {
  return mongoose.Types.ObjectId.isValid(value);
}
