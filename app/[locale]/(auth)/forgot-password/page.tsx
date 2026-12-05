import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { ForgotPassword } from "./components/forgot-password";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "ForgotPassword",
  });
  return { title: t("metaTitle") };
}

export default async function ForgotPasswordPage({
  params,
}: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return <ForgotPassword />;
}
