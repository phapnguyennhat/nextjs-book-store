"use client";

import * as React from "react";
import { CircleCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AuthCard } from "@/components/auth/auth-card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { useGuestOnly } from "@/hooks/use-guest-only";
import { CheckEmail } from "@/components/auth/check-email";
import { SignInForm } from "@/components/auth/sign-in-form";

/** Sign-in form, or the "verify your email" step when the backend refuses an unverified account. */
export function SignIn({ admin = false }: { admin?: boolean }) {
  const t = useTranslations(admin ? "AdminSignIn" : "SignIn");
  const ts = useTranslations("SignIn");
  // Kept in memory, not the URL, so the address doesn't end up in history or server logs.
  const [unverifiedEmail, setUnverifiedEmail] = React.useState<string | null>(
    null,
  );
  // Set by the profile page after a password change, which signs out every device.
  const [passwordChanged, setPasswordChanged] = React.useState(false);
  React.useEffect(() => {
    // Read after mount (not useSearchParams) so the page stays in the static prerender, like SignInForm's `next`.
    const notice = new URLSearchParams(window.location.search).get("notice");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the URL after hydration
    setPasswordChanged(notice === "password-changed");
  }, []);

  // Signed in already: on the way out (see useGuestOnly), so render nothing.
  if (useGuestOnly(admin)) return null;

  if (unverifiedEmail) {
    return (
      <CheckEmail
        email={unverifiedEmail}
        reason="unverified"
        onBack={() => setUnverifiedEmail(null)}
      />
    );
  }

  return (
    <AuthCard
      title={t("title")}
      description={t("description")}
      footer={
        admin
          ? undefined
          : { prompt: t("noAccount"), href: "/sign-up", label: t("signUpLink") }
      }
    >
      {passwordChanged && (
        <Alert className="mb-6">
          <CircleCheckIcon />
          <AlertTitle>{ts("passwordChanged")}</AlertTitle>
        </Alert>
      )}
      <SignInForm admin={admin} onUnverified={setUnverifiedEmail} />
    </AuthCard>
  );
}
