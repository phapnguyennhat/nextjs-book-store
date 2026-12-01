"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import { AuthCard } from "@/components/auth/auth-card";
import { useSession } from "@/components/session-provider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";

/**
 * Admin landing. The role check here only decides what to show: every /api/admin/** call is
 * authorized again by the backend, so a forged client state gets nothing.
 */
export function AdminHome() {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const router = useRouter();
  const { user, setUser } = useSession();

  React.useEffect(() => {
    if (user === null) router.replace("/admin/sign-in");
  }, [user, router]);

  if (!user) return <Spinner className="mx-auto size-6" />;

  async function signOut() {
    await logout(locale).catch(() => {}); // best effort: the backend clears cookies even for dead tokens
    setUser(null); // the effect above then sends us to /admin/sign-in
  }

  const isAdmin = user.role === "ADMIN";
  return (
    <AuthCard
      title={t("title")}
      description={
        isAdmin ? t("signedInAs", { name: user.fullName }) : t("forbidden")
      }
    >
      <Button size="lg" className="w-full" onClick={signOut}>
        {isAdmin ? t("signOut") : t("switchAccount")}
      </Button>
    </AuthCard>
  );
}
