"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { reviewShop, setShopLocked, type ShopRow } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

export type ShopAction = {
  type: "approve" | "reject" | "lock" | "unlock";
  row: ShopRow;
};

const REASON_MAX = 1000; // backend: @Size(max = 1000)

/** The backend's translated detail when it sent one (e.g. "KYC is not waiting for review"), else a generic line. */
export function errorText(
  error: unknown,
  te: (key: "network" | "unexpected") => string,
) {
  if (error instanceof ApiError)
    return error.problem.detail ?? te("unexpected");
  return te("network");
}

/** Confirmation for every state-changing shop action; a rejection also asks for the reason the seller will see. */
export function ShopActionDialog({
  action,
  onClose,
  onDone,
}: {
  action: ShopAction | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("AdminShops");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [reason, setReason] = React.useState("");
  const [reasonError, setReasonError] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Keep the last action while the dialog animates closed, so its text doesn't blank out mid-fade.
  const [shown, setShown] = React.useState(action);
  if (action && action !== shown) {
    setShown(action);
    setReason("");
    setReasonError(null);
    setError(null);
  }

  async function confirm() {
    if (!action) return;
    const { type, row } = action;
    if (type === "reject") {
      const trimmed = reason.trim();
      if (!trimmed) return setReasonError(t("confirm.reasonRequired"));
      if (trimmed.length > REASON_MAX)
        return setReasonError(t("confirm.reasonTooLong", { max: REASON_MAX }));
    }
    setBusy(true);
    setError(null);
    try {
      if (type === "approve")
        await reviewShop(row.shopId, "APPROVED", undefined, locale);
      else if (type === "reject")
        await reviewShop(row.shopId, "REJECTED", reason.trim(), locale);
      else await setShopLocked(row.shopId, type === "lock", locale);
      onDone();
    } catch (e) {
      setError(errorText(e, te));
    } finally {
      setBusy(false);
    }
  }

  const type = shown?.type ?? "approve";
  const name = shown?.row.shopName ?? "";
  const destructive = type === "reject" || type === "lock";

  return (
    <AlertDialog
      open={!!action}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t(`confirm.${type}.title`)}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(`confirm.${type}.body`, { name })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {type === "reject" && (
          <Field data-invalid={!!reasonError}>
            <FieldLabel htmlFor="reject-reason">
              {t("confirm.reason")}
            </FieldLabel>
            <Textarea
              id="reject-reason"
              value={reason}
              maxLength={REASON_MAX}
              rows={4}
              placeholder={t("confirm.reasonPlaceholder")}
              aria-invalid={!!reasonError}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(null);
              }}
            />
            {reasonError && <FieldError>{reasonError}</FieldError>}
          </Field>
        )}

        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>
            {t("confirm.cancel")}
          </AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            disabled={busy}
            onClick={confirm}
          >
            {busy && <Spinner data-icon="inline-start" />}
            {t(`actions.${type}`)}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
