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
import { Spinner } from "@/components/ui/spinner";
import type { Category } from "@/lib/api/category";
import { errorText } from "@/lib/api/error-text";

import { useDeleteCategory } from "../hooks/use-category-queries";

/** Confirms a delete and says where the category's books go. */
export function CategoryDeleteDialog({
  category,
  fallback,
  onClose,
}: {
  category: Category | null;
  fallback: Category | undefined;
  onClose: () => void;
}) {
  const t = useTranslations("AdminCategories.confirmDelete");
  const te = useTranslations("Errors");
  const vi = useLocale() === "vi";
  const mutation = useDeleteCategory();
  const busy = mutation.isPending;
  const [error, setError] = React.useState<string | null>(null);

  // Keep the last category while the dialog animates closed.
  const [shown, setShown] = React.useState(category);
  if (category && category !== shown) {
    setShown(category);
    setError(null);
  }

  const label = (c: Category | null | undefined) =>
    c ? (vi ? c.nameVi : c.nameEn) : "";

  async function confirm() {
    if (!category) return;
    setError(null);
    try {
      await mutation.mutateAsync(category.id);
      onClose();
    } catch (e) {
      setError(errorText(e, te));
    }
  }

  return (
    <AlertDialog
      open={!!category}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("body", { name: label(shown), fallback: label(fallback) })}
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
