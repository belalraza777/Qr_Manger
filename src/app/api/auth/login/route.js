import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth/auth";
import { connectDb } from "@/lib/database/mongodb";
import User from "@/lib/models/User";
import { normalizeEmail, validateLoginCredentials } from "@/lib/schemas/user";
import { cookies } from "next/headers";

export async function POST(request) {
  // Parse request body from the client.
  const { email, password } = await request.json();

  // Validate email and password format.
  const validation = validateLoginCredentials({ email, password });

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

  // Normalize email to match stored records.
  const normalizedEmail = normalizeEmail(email);
  // Connect to Mongo and find the user.
  await connectDb();

  const user = await User.findOne({ email: normalizedEmail }).lean();

  if (!user) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Invalid credentials.",
      },
      { status: 401 }
    );
  }

  const storedName = user.name || "";

  // Compare the provided password with the stored hash.
  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Invalid credentials.",
      },
      { status: 401 }
    );
  }

  // Issue a short-lived session token for the client.
  const token = signToken({
    userId: user._id.toString(),
    name: storedName,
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
      name: storedName,
      email: normalizedEmail,
      token,
    },
    message: "Logged in.",
  });
}
