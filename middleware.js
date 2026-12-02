import { NextResponse } from "next/server";

// Helper function to decode the JWT token and extract the userId
function getUserId(token) {
  try {
    const payloadPart = token.split(".")[1];

    if (!payloadPart) {
      return null;
    }

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(paddedBase64));

    return payload?.userId || null;
  } catch (error) {
    return null;
  }
}

// Middleware function to handle authentication and authorization
export function middleware(request) {
  const isApiQr = request.nextUrl.pathname.startsWith("/api/qr");
  const token = request.cookies.get("token")?.value;

  if (!token) {
    if (isApiQr) {
      return NextResponse.json(
        {
          statuscode: 401,
          success: false,
          data: null,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userId = getUserId(token);

  if (!userId) {
    if (isApiQr) {
      return NextResponse.json(
        {
          statuscode: 401,
          success: false,
          data: null,
          message: "Invalid token.",
        },
        { status: 401 }
      );
    }

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isApiQr) {
    const headers = new Headers(request.headers);
    headers.set("x-user-id", userId);

    return NextResponse.next({
      request: {
        headers,
      },
    });
  }

  return NextResponse.next();
}

// Protected pages that require authentication
export const config = {
  matcher: ["/dashboard/:path*", "/create/:path*", "/profile/:path*", "/api/qr", "/api/qr/:path*"],
};
