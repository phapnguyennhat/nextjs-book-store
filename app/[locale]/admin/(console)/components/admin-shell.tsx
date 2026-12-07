"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { AdminCentered } from "@/components/admin/admin-centered";
import { AuthCard } from "@/components/auth/auth-card";
import { ConsoleShell } from "@/components/console/console-shell";
import { useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePathname, useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";

import { ADMIN_NAV } from "./admin-nav";

/**
 * Admin console frame. The role check here only decides what to show: every /api/admin/** call
 * is authorized again by the backend, so a forged client state gets nothing.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useSession();

  React.useEffect(() => {
    if (user === null)
      router.replace(`/admin/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [user, router, pathname]);

  async function signOut() {
    await logout(locale).catch(() => {}); // best effort: the backend clears cookies even for dead tokens
    setUser(null); // the effect above then sends us to /admin/sign-in
  }

  if (!user) {
    return (
      <AdminCentered>
        <Spinner className="mx-auto size-6" />
      </AdminCentered>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <AdminCentered>
        <AuthCard title={t("title")} description={t("forbidden")}>
          <Button size="lg" className="w-full" onClick={signOut}>
            {t("switchAccount")}
          </Button>
        </AuthCard>
      </AdminCentered>
    );
  }

  return (
    <ConsoleShell
      title={t("title")}
      navLabel={t("navLabel")}
      nav={ADMIN_NAV}
      user={user}
      onSignOut={() => void signOut()}
    >
      {children}
    </ConsoleShell>
  );
}
