import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Sell } from "@/components/shop/sell";
import type { routing } from "@/i18n/routing";

import { SellIntro } from "./components/sell-intro";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/sell">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Sell",
  });
  return { title: t("metaTitle") };
}

// Static shell; everything about the seller is loaded in the browser (see SessionProvider for why).
export default async function SellPage({
  params,
}: PageProps<"/[locale]/sell">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <SellIntro />
      <Sell />
    </>
  );
}
