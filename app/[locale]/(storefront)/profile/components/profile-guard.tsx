"use client";

import * as React from "react";

import { useSession } from "@/hooks/use-session";
import { usePathname, useRouter } from "@/i18n/navigation";

/**
 * Sends signed-out visitors to sign-in and back. Renders nothing and doesn't wrap the page, so the page still
 * prerenders (Next validates that every segment renders for instant navigation).
 */
export function ProfileGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useSession();

  // Client-side: the access cookie may be gone while the refresh cookie still holds the session.
  React.useEffect(() => {
    if (user === null)
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [user, router, pathname]);

  return null;
}
