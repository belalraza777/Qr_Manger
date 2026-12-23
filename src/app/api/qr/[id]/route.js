import { auth } from "@clerk/nextjs/server";
import { deleteQR, updateQR, getAnalytics } from "@/lib/qr/qr";

//UPDATE an existing QR entry by id.
export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const { userId } = await auth();

    if (!userId) {
      return unauthorizedResponse();
    }

    const body = await req.json();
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
    const { userId } = await auth();

    if (!userId) {
      return unauthorizedResponse();
    }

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
    const { userId } = await auth();

    if (!userId) {
      return unauthorizedResponse();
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