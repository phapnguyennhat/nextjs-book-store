import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { ResetPassword } from "./components/reset-password";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "ResetPassword",
  });
  // Token links must never be indexed or followed by crawlers.
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

export default async function ResetPasswordPage({
  params,
}: PageProps<"/[locale]/reset-password">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return <ResetPassword />;
}
