import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";
import { guestOnlyRedirect, signedInOnlyRedirect } from "./lib/guest-only";

const intl = createMiddleware(routing);

// Set by the Spring Boot backend (httpOnly, path "/", expires with the 15-minute token). Its presence is an
// optimistic "signed in": good enough to skip the sign-in form and bounce signed-out visitors off /cart before
// rendering it. Real authorization stays on the backend, and SessionProvider / useGuestOnly cover a session
// kept alive only by the refresh cookie.
const ACCESS_COOKIE = "access_token";

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has(ACCESS_COOKIE);
  const target =
    guestOnlyRedirect(pathname, search, signedIn) ??
    signedInOnlyRedirect(pathname, search, signedIn);
  if (target) return NextResponse.redirect(new URL(target, request.url));
  return intl(request);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
