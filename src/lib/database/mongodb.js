import mongoose from "mongoose";

// Get MongoDB URI from environment variables.
const uri = process.env.MONGODB_URI;

// Cache the connection in development to avoid re-opening on hot reloads.
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

// Connect to MongoDB using Mongoose.
export async function connectDb() {
  if (!uri) {
    throw new Error("MONGODB_URI is required.");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  cached.conn = await cached.promise;
  console.log("Connected to MongoDB");
  return cached.conn;
}