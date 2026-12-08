"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ApiError } from "@/lib/api/client";
import { getKyc, myShop, type Kyc, type MyShop } from "@/lib/api/shop";

import { KycStage } from "./kyc-stage";
import { SellHeading } from "./sell-heading";
import { SellPanel } from "./sell-panel";
import { SellSteps } from "./sell-steps";
import { ShopForm } from "@/components/shop/shop-form";

type State =
  | { step: "loading" }
  | { step: "error" }
  | { step: "shop" } // no shop yet
  // editingShop: back on step 1. KYC stays mounted (hidden) so unsaved answers survive the detour.
  | { step: "kyc"; shop: MyShop; kyc: Kyc | null; editingShop: boolean };

const notFound = (e: unknown) => e instanceof ApiError && e.status === 404;

/** Seller onboarding: create the store, fill in KYC, then wait for (or see) the review. */
export function Sell() {
  const t = useTranslations("Sell");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const [state, setState] = React.useState<State>({ step: "loading" });

  const load = React.useCallback(async () => {
    setState({ step: "loading" });
    try {
      const shop = await myShop(locale);
      if (shop.kycStatus === "APPROVED") {
        // Seed the console's cached shop, or a stale "pending" copy would send the seller straight back here.
        queryClient.setQueryData(["my-shop", locale], shop);
        router.replace("/seller");
        return; // keep the spinner while navigating
      }
      // No KYC row yet (NOT_SUBMITTED) is a 404 too: just an empty form.
      const kyc =
        shop.kycStatus === "NOT_SUBMITTED"
          ? null
          : await getKyc(locale).catch((e) => {
              if (notFound(e)) return null;
              throw e;
            });
      setState({ step: "kyc", shop, kyc, editingShop: false });
    } catch (e) {
      setState(notFound(e) ? { step: "shop" } : { step: "error" });
    }
  }, [locale, queryClient, router]);

  // Client-side guard: the access cookie may be gone while the refresh cookie still holds the session.
  React.useEffect(() => {
    if (user === null)
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on sign-in, like SessionProvider
    else if (user) void load();
  }, [user, router, pathname, load]);

  if (!user || state.step === "loading") {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-6" aria-label={t("loading")} />
      </div>
    );
  }

  if (state.step === "error") {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>{t("loadError")}</AlertTitle>
        <AlertDescription>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => void load()}
          >
            {t("retry")}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const progress =
    state.step === "shop"
      ? 0
      : state.kyc?.status === "PENDING" || state.kyc?.status === "APPROVED"
        ? 2
        : 1;

  if (state.step === "shop") {
    return (
      <div className="flex flex-col gap-8">
        <SellSteps progress={0} viewing={0} done={false} />
        <SellPanel>
          <SellHeading title={t("shop.title")} lead={t("shop.lead")} />
          <ShopForm
            defaultEmail={user.email}
            onSaved={(shop) =>
              setState({ step: "kyc", shop, kyc: null, editingShop: false })
            }
          />
        </SellPanel>
      </div>
    );
  }

  const editShop = (editingShop: boolean) =>
    setState({ ...state, editingShop });
  return (
    <div className="flex flex-col gap-8">
      <SellSteps
        progress={progress}
        viewing={state.editingShop ? 0 : progress}
        done={state.kyc?.status === "APPROVED"}
        // The store can be edited in any KYC state (the backend allows it); the review step itself can't be left.
        onSelect={(i) => editShop(i === 0)}
      />
      <SellPanel>
        {state.editingShop && (
          <>
            <SellHeading
              title={t("editShop.title")}
              lead={t("editShop.lead")}
            />
            <ShopForm
              shop={state.shop}
              defaultEmail={user.email}
              onSaved={(shop) =>
                setState({ ...state, shop, editingShop: false })
              }
            />
          </>
        )}
        <div hidden={state.editingShop}>
          <KycStage
            shop={state.shop}
            kyc={state.kyc}
            onSubmitted={(kyc) => setState({ ...state, kyc })}
            onBack={() => editShop(true)}
          />
        </div>
      </SellPanel>
    </div>
  );
}
