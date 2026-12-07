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
import type { Book } from "@/lib/api/book";
import { errorText } from "@/lib/api/error-text";

import { useDeleteBook } from "../hooks/use-book-queries";

/** Confirms a (soft) delete. */
export function BookDeleteDialog({
  book,
  onClose,
}: {
  book: Book | null;
  onClose: () => void;
}) {
  const t = useTranslations("SellerBooks.confirmDelete");
  const te = useTranslations("Errors");
  const mutation = useDeleteBook();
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
      await mutation.mutateAsync(book.id);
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
          <AlertDialogTitle>{t("title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("body", { title: shown?.title ?? "" })}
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
