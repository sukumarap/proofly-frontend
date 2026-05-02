import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/admin(.*)"]);
const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, sessionClaims, redirectToSignIn } = auth();
  if (isProtectedRoute(req) && !userId) {
    return redirectToSignIn({ returnBackUrl: req.url });
  }
  const pathname = req.nextUrl.pathname;

  if (isAdminRoute(req) && userId) {
    const role =
      (sessionClaims?.metadata as Record<string, unknown> | undefined)?.admin_role ??
      (sessionClaims?.public_metadata as Record<string, unknown> | undefined)?.admin_role;

    if (!role) {
      return NextResponse.redirect(new URL("/dashboard/projects", req.url));
    }
  }

  if (["/login", "/signup"].includes(pathname) && userId) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (pathname.startsWith("/onboarding/")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
