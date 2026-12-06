"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { PasswordInput } from "@/components/auth/password-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getPathname } from "@/i18n/navigation";
import { deleteAccount } from "@/lib/api/auth";
import { applyApiError } from "@/lib/api/form-errors";
import {
  createDeleteAccountSchema,
  type DeleteAccountValues,
} from "@/lib/validations/auth";

/** Password confirmation inside the delete dialog. */
export function DeleteAccountForm({ onCancel }: { onCancel: () => void }) {
  const t = useTranslations("Profile.delete");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createDeleteAccountSchema(tv), [tv]);
  const form = useForm<DeleteAccountValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  async function onSubmit(values: DeleteAccountValues) {
    setFormError(null);
    try {
      await deleteAccount(values.password, locale);
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          ["password"],
          { network: te("network"), unexpected: te("unexpected") },
          { "auth.wrong-password": "password" },
        ),
      );
      return;
    }
    // The backend cleared the cookies; a full load also resets the session and every cached query.
    window.location.assign(getPathname({ href: "/", locale }));
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {formError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("errorTitle")}</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="delete-account-password">
                {t("password")}
              </FieldLabel>
              <PasswordInput
                {...field}
                id="delete-account-password"
                autoComplete="current-password"
                autoFocus
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <AlertDialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting && (
              <Spinner data-icon="inline-start" />
            )}
            {t("confirm")}
          </Button>
        </AlertDialogFooter>
      </FieldGroup>
    </form>
  );
}
