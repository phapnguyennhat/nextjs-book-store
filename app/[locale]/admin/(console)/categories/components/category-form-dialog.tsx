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
import type { Category } from "@/lib/api/category";

import { CategoryForm } from "./category-form";

/** Create (`target.category` null) or edit dialog. The form remounts on every open, so it starts fresh. */
export function CategoryFormDialog({
  target,
  onClose,
}: {
  target: { category: Category | null } | null;
  onClose: () => void;
}) {
  const t = useTranslations("AdminCategories.form");
  const [busy, setBusy] = React.useState(false);
  // Keep the last target while the dialog animates closed, so the title doesn't flip mid-fade.
  const [shown, setShown] = React.useState(target);
  if (target && target !== shown) setShown(target);
  const category = shown?.category ?? null;

  return (
    <Dialog
      open={!!target}
      onOpenChange={(open) => !open && !busy && onClose()}
    >
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {category ? t("editTitle") : t("createTitle")}
          </DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <CategoryForm
          category={category}
          onBusyChange={setBusy}
          onCancel={onClose}
          onDone={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
