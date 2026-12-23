import { createQR, getUserQRs } from "@/lib/qr/qr";
import { auth } from "@clerk/nextjs/server";

// Create a new QR entry for the user.
export async function POST(req) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return unauthorizedResponse();
    }

    const body = await req.json();
    return await createQR({
      url: body?.url,
      title: body?.title,
      customization: body?.customization,
      userId,
      baseUrl: req.nextUrl?.origin,
    });
  } catch (error) {
    return new Response("Something went wrong", { status: 500 });
  }
}

// Optional for dashboard.
// Fetch all QR entries for the user.
export async function GET(req) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return unauthorizedResponse();
    }

    return await getUserQRs({ userId, baseUrl: req.nextUrl?.origin });
  } catch (error) {
    return new Response("Something went wrong", { status: 500 });
  }
}

function unauthorizedResponse() {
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