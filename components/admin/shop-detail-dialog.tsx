"use client";

import * as React from "react";
import { CircleAlertIcon, ExternalLinkIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { errorText } from "@/components/admin/shop-action-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { shopKyc, type ReviewedStatus, type ShopRow } from "@/lib/api/admin";
import type { DocumentType, Kyc } from "@/lib/api/shop";
import { formatDate } from "@/lib/date";

export const STATUS_BADGE = {
  PENDING: "outline",
  APPROVED: "default",
  REJECTED: "destructive",
} as const satisfies Record<ReviewedStatus, string>;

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
  const locale = useLocale();
  const [kyc, setKyc] = React.useState<Kyc | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Keep the last row while the dialog animates closed.
  const [shown, setShown] = React.useState(row);
  if (row && row !== shown) {
    setShown(row);
    setKyc(null);
    setError(null);
  }

  React.useEffect(() => {
    if (!row) return;
    let cancelled = false;
    shopKyc(row.shopId, locale).then(
      (k) => !cancelled && setKyc(k),
      (e) => !cancelled && setError(errorText(e, te)),
    );
    return () => {
      cancelled = true;
    };
  }, [row, locale, te]);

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

            <Section title={tk("sections.identity")}>
              <Item label={tk("fields.legalName")} value={kyc.legalName} />
              <Item label={tk("fields.idNumber")} value={kyc.idNumber} />
              <Item
                label={tk("fields.idIssueDate")}
                value={date(kyc.idIssueDate)}
              />
              <Item
                label={tk("fields.idIssuePlace")}
                value={kyc.idIssuePlace}
              />
              <Item
                label={tk("fields.dateOfBirth")}
                value={date(kyc.dateOfBirth)}
              />
              <Item
                label={tk("fields.permanentAddress")}
                value={kyc.permanentAddress}
              />
            </Section>

            {kyc.business && (
              <Section title={tk("sections.business")}>
                <Item
                  label={tk("fields.business.businessName")}
                  value={kyc.business.businessName}
                />
                <Item
                  label={tk("fields.business.registrationNumber")}
                  value={kyc.business.registrationNumber}
                />
                <Item
                  label={tk("fields.business.registrationDate")}
                  value={date(kyc.business.registrationDate ?? null)}
                />
                <Item
                  label={tk("fields.business.taxCode")}
                  value={kyc.business.taxCode}
                />
                <Item
                  label={tk("fields.business.registeredAddress")}
                  value={kyc.business.registeredAddress}
                />
              </Section>
            )}

            {kyc.bank && (
              <Section title={tk("sections.bank")}>
                <Item
                  label={tk("fields.bank.bankCode")}
                  value={kyc.bank.bankCode}
                />
                <Item
                  label={tk("fields.bank.accountNumber")}
                  value={kyc.bank.accountNumber}
                />
                <Item
                  label={tk("fields.bank.accountHolder")}
                  value={kyc.bank.accountHolder}
                />
              </Section>
            )}

            <Section title={t("detail.documents")}>
              {(Object.entries(kyc.documents) as [DocumentType, string][]).map(
                ([type, url]) => (
                  <Item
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
            </Section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <Separator />
      <h3 className="font-semibold">{title}</h3>
      <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-1.5">
        {children}
      </dl>
    </section>
  );
}

function Item({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{value ?? "–"}</dd>
    </>
  );
}
