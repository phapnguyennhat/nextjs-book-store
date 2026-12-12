"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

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
import { Spinner } from "@/components/ui/spinner";
import { useAddressMutations } from "@/hooks/use-addresses";
import type { Address } from "@/lib/api/address";
import { errorText } from "@/lib/api/error-text";

export function AddressDeleteDialog({
  address,
  onClose,
}: {
  address: Address | null;
  onClose: () => void;
}) {
  const t = useTranslations("Address.delete");
  const te = useTranslations("Errors");
  const { remove } = useAddressMutations();
  const busy = remove.isPending;
  const [error, setError] = React.useState<string | null>(null);

  // Keep the last address while the dialog animates closed.
  const [shown, setShown] = React.useState(address);
  if (address && address !== shown) {
    setShown(address);
    setError(null);
  }

  async function confirm() {
    if (!address) return;
    setError(null);
    try {
      await remove.mutateAsync(address.id);
      onClose();
    } catch (e) {
      setError(errorText(e, te));
    }
  }

  return (
    <AlertDialog
      open={!!address}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("body", { address: shown?.address ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{t("cancel")}</AlertDialogCancel>
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy && <Spinner data-icon="inline-start" />}
            {t("confirm")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
