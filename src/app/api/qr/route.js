import { createQR, getUserQRs } from "@/lib/qr/qr";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/auth";

// Extract the user id from headers or auth cookie.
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

// Create a new QR entry for the user.
export async function POST(req) {
  try {
    const body = await req.json();
    const userId = await getUserIdFromRequest(req);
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
    const userId = await getUserIdFromRequest(req);
    return await getUserQRs({ userId, baseUrl: req.nextUrl?.origin });
  } catch (error) {
    return new Response("Something went wrong", { status: 500 });
  }
}