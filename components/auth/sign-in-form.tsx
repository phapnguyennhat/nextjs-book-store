"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { PasswordInput } from "@/components/auth/password-input";
import { useSession } from "@/components/session-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Link, useRouter } from "@/i18n/navigation";
import { login, logout } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { applyApiError } from "@/lib/api/form-errors";
import { safeNext } from "@/lib/safe-redirect";
import { createSignInSchema, type SignInValues } from "@/lib/validations/auth";

export function SignInForm({
  onUnverified,
  admin = false,
}: {
  /** Right password, unverified email: the backend refuses (403) and the card switches to "verify". */
  onUnverified: (email: string) => void;
  /** Admin console sign-in: only ADMIN accounts get through, and they land on /admin. */
  admin?: boolean;
}) {
  const t = useTranslations("SignIn");
  const ta = useTranslations("AdminSignIn");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const router = useRouter();
  const { setUser } = useSession();
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createSignInSchema(tv), [tv]);
  const form = useForm<SignInValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: SignInValues) {
    setFormError(null);
    try {
      const user = await login(values, locale); // the backend sets httpOnly auth cookies on this origin
      // UX only: the real gate is hasRole("ADMIN") on /api/admin/** in the backend.
      if (admin && user.role !== "ADMIN") {
        // Drop the cookies login just set, so a shopper isn't left signed in by the admin page.
        await logout(locale).catch(() => {});
        setUser(null); // login replaced any earlier session's cookies, so that one is gone too
        return setFormError(ta("notAdmin"));
      }
      setUser(user); // the header shows the account right away
      // Read at submit time (not useSearchParams) so the form stays in the static prerender.
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(safeNext(next, admin ? "/admin" : "/"));
      router.refresh(); // re-render server components so they see the new cookies
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "auth.email-not-verified"
      ) {
        return onUnverified(values.email);
      }
      setFormError(
        applyApiError(error, form.setError, ["email", "password"], {
          network: te("network"),
          unexpected: te("unexpected"),
        }),
      );
    }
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
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="sign-in-email">{t("email")}</FieldLabel>
              <Input
                {...field}
                id="sign-in-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              {/* The link sits after the input in the DOM so Tab goes email → password → submit-adjacent
                  link, while the grid still shows it on the label row. */}
              <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3">
                <FieldLabel htmlFor="sign-in-password">
                  {t("password")}
                </FieldLabel>
                <div className="col-span-2 row-start-2">
                  <PasswordInput
                    {...field}
                    id="sign-in-password"
                    autoComplete="current-password"
                    aria-invalid={fieldState.invalid}
                  />
                </div>
                <Link
                  href="/forgot-password"
                  className="col-start-2 row-start-1 text-sm font-semibold text-teal underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting && <Spinner data-icon="inline-start" />}
          {t("submit")}
        </Button>
      </FieldGroup>
    </form>
  );
}
