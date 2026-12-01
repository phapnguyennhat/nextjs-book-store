import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SignIn } from "@/components/auth/sign-in";
import type { routing } from "@/i18n/routing";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/admin/sign-in">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "AdminSignIn",
  });
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

export default async function AdminSignInPage({
  params,
}: PageProps<"/[locale]/admin/sign-in">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return <SignIn admin />;
}
