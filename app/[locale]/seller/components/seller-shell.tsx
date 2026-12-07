"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ConsoleShell } from "@/components/console/console-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useMyShop } from "@/hooks/use-my-shop";
import { useSession } from "@/hooks/use-session";
import { usePathname, useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";

import { SELLER_NAV } from "./seller-nav";

/**
 * Seller console frame, open only to owners of an approved shop; anyone else is sent to sign in or to /sell.
 * Like the admin console this only decides what to show: the backend authorizes every /api/my-shop call.
 */
export function SellerShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Seller");
  const ts = useTranslations("Sell");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useSession();
  const { data: shop, isError, refetch } = useMyShop();
  const approved = shop?.kycStatus === "APPROVED";

  React.useEffect(() => {
    if (user === null)
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
    // null = no shop yet; a shop still in KYC goes back to the onboarding wizard
    else if (shop === null || (shop && !approved)) router.replace("/sell");
  }, [user, shop, approved, router, pathname]);

  async function signOut() {
    await logout(locale).catch(() => {}); // best effort: the backend clears cookies even for dead tokens
    setUser(null); // the effect above then sends us to /sign-in
  }

  if (isError) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-24">
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{ts("loadError")}</AlertTitle>
          <AlertDescription>
            <Button
              variant="outline"
              className="mt-2"
              onClick={() => void refetch()}
            >
              {ts("retry")}
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!user || !approved) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Spinner className="size-6" aria-label={ts("loading")} />
      </div>
    );
  }

  return (
    <ConsoleShell
      title={t("title")}
      navLabel={t("navLabel")}
      nav={SELLER_NAV}
      user={user}
      onSignOut={() => void signOut()}
    >
      {children}
    </ConsoleShell>
  );
}
