"use client";

import * as React from "react";
import { CircleAlertIcon, ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { ShopRow } from "@/lib/api/admin";
import type { DocumentType } from "@/lib/api/shop";

import { useShopKyc } from "../hooks/use-shop-queries";
import { formatDate } from "../lib/date";
import { errorText } from "@/lib/api/error-text";
import { STATUS_BADGE } from "../lib/status-badge";
import { DetailItem } from "./detail-item";
import { DetailSection } from "./detail-section";

const DOCUMENT_LABEL = {
  ID_FRONT: "idFrontKey",
  ID_BACK: "idBackKey",
  SELFIE: "selfieKey",
  BUSINESS_LICENSE: "business.licenseKey",
} as const satisfies Record<DocumentType, string>;

/** Read-only view of a shop's KYC. Document links are presigned and expire after a few minutes. */
export function ShopDetailDialog({
  row,
  onClose,
}: {
  row: ShopRow | null;
  onClose: () => void;
}) {
  const t = useTranslations("AdminShops");
  const tk = useTranslations("Kyc");
  const te = useTranslations("Errors");
  // Keep the last row while the dialog animates closed.
  const [shown, setShown] = React.useState(row);
  if (row && row !== shown) setShown(row);

  // Fetches only while open; reopening the same shop within a minute reuses the cached KYC.
  const kycQuery = useShopKyc(shown?.shopId, !!row);
  const kyc = kycQuery.data;
  const error = kycQuery.error ? errorText(kycQuery.error, te) : null;

  const date = (value: string | null) => (value ? formatDate(value) : "–");

  return (
    <Dialog open={!!row} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{shown?.shopName}</DialogTitle>
          <DialogDescription>
            {shown && `${shown.email} · ${shown.phone}`}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {!kyc && !error && <Spinner className="mx-auto my-6 size-5" />}

        {kyc && (
          <div className="flex flex-col gap-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  STATUS_BADGE[kyc.status as keyof typeof STATUS_BADGE] ??
                  "outline"
                }
              >
                {t(`status.${kyc.status as keyof typeof STATUS_BADGE}`)}
              </Badge>
              {kyc.sellerType && (
                <Badge variant="secondary">
                  {tk(`sellerTypes.${kyc.sellerType}.title`)}
                </Badge>
              )}
              <span className="text-muted-foreground">
                {t("detail.submittedAt", { date: date(kyc.submittedAt) })}
              </span>
            </div>

            {kyc.rejectionReason && (
              <Alert variant="destructive">
                <CircleAlertIcon />
                <AlertTitle>{t("detail.rejectionReason")}</AlertTitle>
                <AlertDescription>{kyc.rejectionReason}</AlertDescription>
              </Alert>
            )}

            <DetailSection title={tk("sections.identity")}>
              <DetailItem
                label={tk("fields.legalName")}
                value={kyc.legalName}
              />
              <DetailItem label={tk("fields.idNumber")} value={kyc.idNumber} />
              <DetailItem
                label={tk("fields.idIssueDate")}
                value={date(kyc.idIssueDate)}
              />
              <DetailItem
                label={tk("fields.idIssuePlace")}
                value={kyc.idIssuePlace}
              />
              <DetailItem
                label={tk("fields.dateOfBirth")}
                value={date(kyc.dateOfBirth)}
              />
              <DetailItem
                label={tk("fields.permanentAddress")}
                value={kyc.permanentAddress}
              />
            </DetailSection>

            {kyc.business && (
              <DetailSection title={tk("sections.business")}>
                <DetailItem
                  label={tk("fields.business.businessName")}
                  value={kyc.business.businessName}
                />
                <DetailItem
                  label={tk("fields.business.registrationNumber")}
                  value={kyc.business.registrationNumber}
                />
                <DetailItem
                  label={tk("fields.business.registrationDate")}
                  value={date(kyc.business.registrationDate ?? null)}
                />
                <DetailItem
                  label={tk("fields.business.taxCode")}
                  value={kyc.business.taxCode}
                />
                <DetailItem
                  label={tk("fields.business.registeredAddress")}
                  value={kyc.business.registeredAddress}
                />
              </DetailSection>
            )}

            {kyc.bank && (
              <DetailSection title={tk("sections.bank")}>
                <DetailItem
                  label={tk("fields.bank.bankCode")}
                  value={kyc.bank.bankCode}
                />
                <DetailItem
                  label={tk("fields.bank.accountNumber")}
                  value={kyc.bank.accountNumber}
                />
                <DetailItem
                  label={tk("fields.bank.accountHolder")}
                  value={kyc.bank.accountHolder}
                />
              </DetailSection>
            )}

            <DetailSection title={t("detail.documents")}>
              {(Object.entries(kyc.documents) as [DocumentType, string][]).map(
                ([type, url]) => (
                  <DetailItem
                    key={type}
                    label={tk(`fields.${DOCUMENT_LABEL[type]}`)}
                    value={
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-teal underline-offset-4 hover:underline"
                      >
                        {t("detail.open")}
                        <ExternalLinkIcon
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    }
                  />
                ),
              )}
            </DetailSection>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
