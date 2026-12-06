"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { DeleteAccountForm } from "./delete-account-form";

/** Danger zone: a password-confirmed dialog before the soft delete. */
export function DeleteAccount() {
  const t = useTranslations("Profile.delete");
  const [open, setOpen] = React.useState(false);

  return (
    <Card className="ring-destructive/40">
      <CardHeader>
        <CardTitle className="text-lg font-bold">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger render={<Button variant="destructive" />}>
            {t("button")}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("dialogTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("dialogDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {/* Unmounted on close, so a typed password doesn't linger. */}
            {open && <DeleteAccountForm onCancel={() => setOpen(false)} />}
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
