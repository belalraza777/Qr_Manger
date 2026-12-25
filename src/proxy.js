import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

//protected routes that require authentication
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/create(.*)",
]);

// Protect dashboard and create routes.
export default clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }
});

//config object that specifies the routes to match for the middleware
export const config = {
  matcher: [
    "/((?!r(?:/|$)|_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico)).*)",
    "/(api|trpc)(.*)",
  ],
};