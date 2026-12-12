import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SignedInGuard } from "@/components/site/signed-in-guard";
import type { routing } from "@/i18n/routing";

import { CheckoutContent } from "./components/checkout-content";
import { CheckoutHeader } from "./components/checkout-header";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/checkout">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Checkout",
  });
  return { title: t("metaTitle") };
}

export default async function CheckoutPage({
  params,
}: PageProps<"/[locale]/checkout">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <SignedInGuard />
      <CheckoutHeader />
      <CheckoutContent />
    </>
  );
}
