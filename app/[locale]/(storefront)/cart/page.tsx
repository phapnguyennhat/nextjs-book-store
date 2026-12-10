import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { CartContent } from "./components/cart-content";
import { CartGuard } from "./components/cart-guard";
import { CartHeader } from "./components/cart-header";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cart">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Cart",
  });
  return { title: t("metaTitle") };
}

export default async function CartPage({
  params,
}: PageProps<"/[locale]/cart">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <CartGuard />
      <CartHeader />
      <CartContent />
    </>
  );
}
