import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { nextjsRateLimit } from "@universal-rate-limit/nextjs";

//protected routes that require authentication
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/create(.*)",
]);

const globalRateLimit = nextjsRateLimit({
  limit: 50,
  algorithm: {
    type: "sliding-window",
    windowMs: 60_000, 
  },
  prefix: "global",
  legacyHeaders: true,
});

// Protect dashboard and create routes.
export default clerkMiddleware(async (auth, request) => {
  const result = await globalRateLimit(request);

  if (result.limited) {
    return Response.json(
      {
        statuscode: 429,
        success: false,
        data: null,
        message: "Too many requests. Try again later.",
      },
      {
        status: 429,
        headers: result.headers,
      }
    );
  }

  if (isProtectedRoute(request)) {
    await auth.protect();
  }
});

//config object that specifies the routes to match for the middleware
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};