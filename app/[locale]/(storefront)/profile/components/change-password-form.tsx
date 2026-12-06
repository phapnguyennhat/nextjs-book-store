"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { PasswordInput } from "@/components/auth/password-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getPathname } from "@/i18n/navigation";
import { changePassword } from "@/lib/api/auth";
import { applyApiError } from "@/lib/api/form-errors";
import {
  createChangePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validations/auth";

const fields = [
  {
    name: "currentPassword",
    label: "current",
    autoComplete: "current-password",
  },
  { name: "newPassword", label: "new", autoComplete: "new-password" },
  { name: "confirmPassword", label: "confirm", autoComplete: "new-password" },
] as const;

/** Signs out every device on success, so it ends on the sign-in page. */
export function ChangePasswordForm() {
  const t = useTranslations("Profile.password");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createChangePasswordSchema(tv), [tv]);
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ChangePasswordValues) {
    setFormError(null);
    try {
      await changePassword(values.currentPassword, values.newPassword, locale);
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          ["currentPassword", "newPassword"],
          { network: te("network"), unexpected: te("unexpected") },
          { "auth.wrong-password": "currentPassword" },
        ),
      );
      return;
    }
    // The backend cleared the cookies; a full load also resets the session and every cached query.
    window.location.assign(
      getPathname({
        href: {
          pathname: "/sign-in",
          query: { next: "/profile", notice: "password-changed" },
        },
        locale,
      }),
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold">{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            {formError && (
              <Alert variant="destructive">
                <CircleAlertIcon />
                <AlertTitle>{t("errorTitle")}</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            {fields.map(({ name, label, autoComplete }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`profile-${name}`}>
                      {t(label)}
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      id={`profile-${name}`}
                      autoComplete={autoComplete}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      name === "newPassword" && (
                        <FieldDescription>{t("newHint")}</FieldDescription>
                      )
                    )}
                  </Field>
                )}
              />
            ))}

            <div>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Spinner data-icon="inline-start" />
                )}
                {t("submit")}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
