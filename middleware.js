import { NextResponse } from "next/server";

// Protect routes by requiring the auth cookie.
export function middleware(request) {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    // Send unauthenticated users to login and keep the original path.
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Update this list when you add real protected pages.
export const config = {
  matcher: ["/dashboard/:path*"],
};
