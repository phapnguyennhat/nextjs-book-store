import { safeNext } from "./safe-redirect.ts";

/** Pages for signed-out visitors only, with an optional locale prefix (vi is unprefixed, en is /en). */
const GUEST_ONLY = /^\/(?:(vi|en)\/)?(?:sign-in|sign-up)\/?$/;

/** Pages that bounce signed-out visitors straight to sign-in at the proxy instead of rendering a skeleton first. */
const SIGNED_IN_ONLY = /^\/(?:(vi|en)\/)?(cart|checkout)\/?$/;

/**
 * Where to send a signed-in visitor who opened a guest-only page, or null to let the request through.
 * Keeps the visitor's ?next= (same-site only) and their locale prefix.
 */
export function guestOnlyRedirect(pathname: string, search: string, signedIn: boolean) {
  const match = GUEST_ONLY.exec(pathname);
  if (!match || !signedIn) return null;
  // Keep an explicit prefix, /vi included: unprefixed paths follow the locale cookie, which may say otherwise.
  const prefix = match[1] ? `/${match[1]}` : "";
  const next = safeNext(new URLSearchParams(search).get("next"));
  return prefix && next === "/" ? prefix : `${prefix}${next}`;
}

/**
 * Where to send a signed-out visitor who opened a signed-in-only page, or null to let the request through.
 * Keeps an explicit locale prefix on /sign-in and puts the locale-stripped path in ?next=.
 */
export function signedInOnlyRedirect(pathname: string, search: string, signedIn: boolean) {
  const match = SIGNED_IN_ONLY.exec(pathname);
  if (!match || signedIn) return null;
  const prefix = match[1] ? `/${match[1]}` : "";
  const next = `/${match[2]}${search}`;
  return `${prefix}/sign-in?next=${encodeURIComponent(next)}`;
}
