import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/auth";
import { deleteQR, updateQR, getAnalytics } from "@/lib/qr/qr";

// Helper function to extract the user id from headers or auth cookie.
async function getUserIdFromRequest(req) {
  const headerUserId = req.headers.get("x-user-id");

  if (headerUserId) {
    return headerUserId;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token);
    return payload?.userId || null;
  } catch (error) {
    return null;
  }
}

//UPDATE an existing QR entry by id.
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const userId = await getUserIdFromRequest(req);

    return await updateQR({
      qrId: id,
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

// DELETE a QR entry by id.
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const userId = await getUserIdFromRequest(req);

    return await deleteQR({
      qrId: id,
      userId,
    });
  } catch (error) {
    return new Response("Something went wrong", { status: 500 });
  }
}

// FETCH analytics for a QR.
export async function GET(req, { params }) {
  try {
    const { id } = await params;
    const userId = await getUserIdFromRequest(req);

    if (!userId) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    return await getAnalytics({
      qrId: id,
      userId,
      days: Number(req.nextUrl.searchParams.get("days")) || 30,
    });
  } catch (error) {
    console.error("QR Analytics API Error:", error);
    return Response.json(
      {
        success: false,
        message: "Failed to fetch QR analytics",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}