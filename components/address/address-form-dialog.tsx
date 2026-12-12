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
import type { Address } from "@/lib/api/address";

import { AddressForm } from "./address-form";

/** `target`: an address to edit, "new" to add one, null = closed. */
export function AddressFormDialog({
  target,
  onClose,
  onSaved,
}: {
  target: Address | "new" | null;
  onClose: () => void;
  onSaved?: (saved: Address) => void;
}) {
  const t = useTranslations("Address.form");

  // Keep the last target while the dialog animates closed.
  const [shown, setShown] = React.useState(target);
  if (target && target !== shown) setShown(target);
  const editing = shown && shown !== "new" ? shown : undefined;

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t(editing ? "editTitle" : "addTitle")}</DialogTitle>
          <DialogDescription>{t("lead")}</DialogDescription>
        </DialogHeader>
        {shown && (
          <AddressForm
            key={editing?.id ?? "new"}
            address={editing}
            onSaved={(saved) => {
              onSaved?.(saved);
              onClose();
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
