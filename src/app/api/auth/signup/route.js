import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth/auth";
import { connectDb } from "@/lib/database/mongodb";
import User from "@/lib/models/User";
import {
  normalizeEmail,
  normalizeName,
  validateSignupCredentials,
} from "@/lib/schemas/user";
import { cookies } from "next/headers";

export async function POST(request) {
  // Parse request body from the client.
  const { name, email, password } = await request.json();

  const validation = validateSignupCredentials({ name, email, password });

  if (!validation.ok) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: validation.message,
      },
      { status: 400 }
    );
  }

  // Normalize email to avoid duplicate accounts with casing differences.
  const normalizedEmail = normalizeEmail(email);
  const normalizedName = normalizeName(name);

  if (!normalizedName) {
    return Response.json(
      {
        statuscode: 400,
        success: false,
        data: null,
        message: "Name is required.",
      },
      { status: 400 }
    );
  }
  // Connect to Mongo and check for existing users.
  await connectDb();

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();

  if (existingUser) {
    return Response.json(
      {
        statuscode: 409,
        success: false,
        data: null,
        message: "Email already in use.",
      },
      { status: 409 }
    );
  }

  // Store a hash, never the raw password.
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: normalizedName,
    email: normalizedEmail,
    password: hashedPassword,
    createdAt: new Date(),
  });
  // Ensure name is persisted for legacy schema inconsistencies.
  const savedUser = await User.findByIdAndUpdate(
    user._id,
    { $set: { name: normalizedName } },
    { new: true }
  ).lean();

  // Issue a short-lived session token for the client.
  const token = signToken({
    userId: user._id.toString(),
    name: normalizedName,
    email: normalizedEmail,
  });

  // Store the token in a secure HttpOnly cookie.
  const cookieStore = await cookies();
  cookieStore.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return Response.json({
    statuscode: 200,
    success: true,
    data: {
      userId: user._id.toString(),
      name: savedUser?.name || normalizedName,
      email: savedUser?.email || normalizedEmail,
      token,
    },
    message: "Account created.",
  });
}
