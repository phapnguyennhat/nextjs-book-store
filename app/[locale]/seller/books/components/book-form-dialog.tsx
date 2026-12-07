"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Book } from "@/lib/api/book";

import { BookForm } from "./book-form";

/** Add (`target.book` null) or edit dialog. The form remounts on every open, so it starts fresh. */
export function BookFormDialog({
  target,
  onClose,
}: {
  target: { book: Book | null } | null;
  onClose: () => void;
}) {
  const t = useTranslations("SellerBooks.form");
  const [busy, setBusy] = React.useState(false);
  // Keep the last target while the dialog animates closed, so the title doesn't flip mid-fade.
  const [shown, setShown] = React.useState(target);
  if (target && target !== shown) setShown(target);
  const book = shown?.book ?? null;

  return (
    <Dialog
      open={!!target}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{book ? t("editTitle") : t("createTitle")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <BookForm
          book={book}
          onBusyChange={setBusy}
          onCancel={onClose}
          onDone={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
