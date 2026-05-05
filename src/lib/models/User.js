import mongoose from "mongoose";
import { normalizeEmail } from "@/lib/schemas/user";

// Mongoose schema for auth users.
const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      set: normalizeEmail,
    },
    password: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { collection: "users" }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
