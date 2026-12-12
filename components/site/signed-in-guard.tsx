"use client";

import * as React from "react";
import { useLocale } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { usePathname, useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";

/**
 * Signed-in-only pages (cart, checkout). Fallback client guard if a dead/revoked access_token cookie let the request past proxy.ts:
 * clears the cookies first so /sign-in won't bounce back, then redirects to sign-in.
 */
export function SignedInGuard() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSession();

  React.useEffect(() => {
    if (user !== null) return;
    void logout(locale)
      .catch(() => {})
      .finally(() => {
        router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      });
  }, [user, locale, router, pathname]);

  return null;
}
