import mongoose from "mongoose";

// Get MongoDB URI from environment variables.
const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/qr_manager";

// Check if URI exists.
if (!uri) {
  throw new Error("Please add MONGODB_URI to your environment variables");
}

// Cache the connection in development to avoid re-opening on hot reloads.
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

// Connect to MongoDB using Mongoose.
export async function connectDb() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}