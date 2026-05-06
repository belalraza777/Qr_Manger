import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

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

    return Response.json({
      statuscode: 200,
      success: true,
      data: {
        userId: payload?.userId || null,
        name: payload?.name || null,
        email: payload?.email || null,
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
