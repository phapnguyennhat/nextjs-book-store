"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AddressLocation } from "@/lib/validations/address";

import { LocationPicker } from "./location-picker";

/** Search or click the map to pick a place; "Use this address" hands back its full text. */
export function AddressPickerDialog({
  open,
  onOpenChange,
  initial,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the map opens, with its pin, when the caller already has a location. */
  initial?: AddressLocation;
  onConfirm: (location: AddressLocation) => void;
}) {
  const t = useTranslations("Address.picker");
  const [picked, setPicked] = React.useState(initial);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setPicked(initial); // each opening starts from the saved location, not the last unsaved pick
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("lead")}</DialogDescription>
        </DialogHeader>
        <LocationPicker value={picked} onChange={setPicked} />
        <DialogFooter>
          <Button
            type="button"
            disabled={!picked}
            onClick={() => {
              if (!picked) return;
              onConfirm(picked);
              onOpenChange(false);
            }}
          >
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
