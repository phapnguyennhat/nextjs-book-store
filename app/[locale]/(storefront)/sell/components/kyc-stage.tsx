"use client";

import { BadgeCheckIcon, CircleAlertIcon, HourglassIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Kyc, MyShop } from "@/lib/api/shop";
import { cn } from "@/lib/utils";

import { KycForm } from "./kyc-form";
import { SellHeading } from "./sell-heading";

/** Step 2 and 3: the KYC form, or the pending/approved state once it is submitted. */
export function KycStage({
  shop,
  kyc,
  onSubmitted,
  onBack,
}: {
  shop: MyShop;
  kyc: Kyc | null;
  onSubmitted: (kyc: Kyc) => void;
  onBack: () => void;
}) {
  const t = useTranslations("Sell");
  const format = useFormatter();
  const status = kyc?.status ?? "NOT_SUBMITTED";

  if (status === "PENDING" || status === "APPROVED") {
    const approved = status === "APPROVED";
    const Icon = approved ? BadgeCheckIcon : HourglassIcon;
    const when = approved ? kyc?.reviewedAt : kyc?.submittedAt;
    return (
      <div className="flex flex-col items-start gap-4">
        <Icon
          aria-hidden="true"
          className={cn("size-10", approved ? "text-teal" : "text-gold")}
        />
        <SellHeading
          title={t(approved ? "approved.title" : "pending.title", {
            shop: shop.name,
          })}
          lead={t(approved ? "approved.lead" : "pending.lead")}
        />
        {when && (
          <p className="-mt-6 text-sm text-muted-foreground">
            {t(approved ? "approved.on" : "pending.on", {
              date: format.dateTime(new Date(when), { dateStyle: "medium" }),
            })}
          </p>
        )}
      </div>
    );
  }

  // Shown until resubmitted, even after the rejected KYC is reopened as a draft.
  const reason = kyc?.rejectionReason ?? shop.rejectionReason;
  return (
    <>
      <SellHeading
        title={t("kyc.title", { shop: shop.name })}
        lead={t("kyc.lead")}
      />
      {reason && (
        <Alert variant="destructive" className="mb-8">
          <CircleAlertIcon />
          <AlertTitle>{t("kyc.rejected")}</AlertTitle>
          <AlertDescription>{reason}</AlertDescription>
        </Alert>
      )}
      <KycForm initial={kyc} onSubmitted={onSubmitted} onBack={onBack} />
    </>
  );
}
