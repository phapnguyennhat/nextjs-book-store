"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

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
import type { Book } from "@/lib/api/book";
import { errorText } from "@/lib/api/error-text";

import { useSetBookHidden } from "../hooks/use-book-queries";

/** Confirms taking a book off the storefront. */
export function BookHideDialog({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  const t = useTranslations("SellerBooks");
  const te = useTranslations("Errors");
  const mutation = useSetBookHidden();
  const busy = mutation.isPending;
  const [error, setError] = React.useState<string | null>(null);

  // Keep the last book while the dialog animates closed.
  const [shown, setShown] = React.useState(book);
  if (book && book !== shown) {
    setShown(book);
    setError(null);
  }

  async function confirm() {
    if (!book) return;
    setError(null);
    try {
      const saved = await mutation.mutateAsync({ id: book.id, hidden: true });
      toast.success(t("toast.hidden", { title: saved.title }));
      onClose();
    } catch (e) {
      setError(errorText(e, te));
    }
  }

  return (
    <AlertDialog
      open={!!book}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("confirmHide.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("confirmHide.body", { title: shown?.title ?? "" })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>
            {t("confirmHide.cancel")}
          </AlertDialogCancel>
          <Button disabled={busy} onClick={confirm}>
            {busy && <Spinner data-icon="inline-start" />}
            {t("confirmHide.confirm")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
