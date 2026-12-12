"use client";

import * as React from "react";
import { useLocale } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { useRouter } from "@/i18n/navigation";
import { me } from "@/lib/api/auth";
import { safeNext } from "@/lib/safe-redirect";

/**
 * Client half of "signed-in users can't use sign-in/sign-up" (proxy.ts is the server half). Needed when the
 * access cookie expired but the refresh cookie still holds the session: only the browser can see that.
 * Returns true once the visitor is known to be signed in, so the page can stop rendering its form.
 */
export function useGuestOnly(admin = false) {
  const locale = useLocale();
  const { user, setUser } = useSession();
  const router = useRouter();
  // Admin sign-in only skips the form for admins: a signed-in shopper may still sign in as an admin.
  const leave = !!user && (!admin || user.role === "ADMIN");

  React.useEffect(() => {
    if (!leave) return;
    let cancelled = false;
    // Re-verify first so an expired 15-minute access_token cookie is rotated via /api/auth/refresh before
    // redirecting to a proxy-guarded route like /cart (avoiding a redirect bounce).
    me(locale).then(
      (u) => {
        if (cancelled) return;
        setUser(u);
        if (admin && u.role !== "ADMIN") return;
        const next = new URLSearchParams(window.location.search).get("next");
        router.replace(safeNext(next, admin ? "/admin" : "/"));
      },
      () => {
        if (!cancelled) setUser(null);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [leave, admin, locale, router, setUser]);

  return leave;
}
