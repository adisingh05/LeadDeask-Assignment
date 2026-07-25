import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isLeadsApiRoute = createRouteMatcher(["/api/leads(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    await auth.protect();
    return;
  }

  // POST /api/leads is the public landing-page form submission — everything
  // else under /api/leads (GET the list, PATCH a status) is admin-only.
  // createRouteMatcher only matches on path, not method, so that split is
  // handled explicitly here rather than baked into the matcher.
  if (isLeadsApiRoute(req) && req.method !== "POST") {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
