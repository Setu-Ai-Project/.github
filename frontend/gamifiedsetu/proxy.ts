import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { hasValidClerkEnv } from "./utils/clerkConfig";

// Login / sign-up pages. Logged-in users are sent past these to the app.
const isAuthPage = createRouteMatcher(["/", "/sign-in(.*)", "/sign-up(.*)"]);

// Pages anyone can open without logging in. Everything else needs a session.
const isPublicPage = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/onboarding(.*)",
  "/dashboard(.*)",
  "/dev(.*)", // developer test pages
  "/__clerk(.*)", // Clerk's own proxy path
]);

const clerkHandler = clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();

  if (userId && isAuthPage(req)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (!userId && !isPublicPage(req)) {
    return NextResponse.redirect(new URL("/", req.url));
  }
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  // Prevent 500 MIDDLEWARE_INVOCATION_FAILED on Vercel when Clerk keys are not configured or invalid.
  if (!hasValidClerkEnv() || !process.env.CLERK_SECRET_KEY) {
    return NextResponse.next();
  }

  return clerkHandler(req, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for Clerk's auto-proxy path
    "/__clerk/:path*",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
