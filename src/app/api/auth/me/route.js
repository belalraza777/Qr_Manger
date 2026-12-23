import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/auth";
import { connectDb } from "@/lib/database/mongodb";
import User from "@/lib/models/User";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Not authenticated.",
      },
      { status: 401 }
    );
  }

  try {
    const payload = verifyToken(token);
    await connectDb();

    const user = await User.findById(payload?.userId).lean();

    if (!user) {
      return Response.json(
        {
          statuscode: 401,
          success: false,
          data: null,
          message: "Invalid token.",
        },
        { status: 401 }
      );
    }

    return Response.json({
      statuscode: 200,
      success: true,
      data: {
        userId: user._id.toString(),
        name: user.name || "",
        email: user.email || "",
      },
      message: "Authenticated.",
    });
  } catch (error) {
    return Response.json(
      {
        statuscode: 401,
        success: false,
        data: null,
        message: "Invalid token.",
      },
      { status: 401 }
    );
  }
}
