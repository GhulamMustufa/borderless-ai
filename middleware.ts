import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

const authenticate = clerkMiddleware();
const accountApi = /^\/api\/(chat|history|score|checks-remaining|create-checkout|create-portal|admin)(\/|$)/;

export default function middleware(req: NextRequest, evt: NextFetchEvent) {
  if (!process.env.CLERK_SECRET_KEY?.trim() || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim()) {
    const path = req.nextUrl.pathname;
    const message = "This service is temporarily unavailable. Please try again later.";
    if (accountApi.test(path) || path === "/dashboard") {
      console.error("Clerk configuration is missing for", path);
      if (path === "/dashboard") {
        return new NextResponse(message, { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
      return NextResponse.json({ error: message, code: "AUTH_UNAVAILABLE" }, { status: 503 });
    }
    return NextResponse.next();
  }
  return authenticate(req, evt);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    '/__clerk/:path*',
  ],
};
