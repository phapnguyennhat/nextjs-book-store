import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { OrdersEmpty } from "./components/orders-empty";
import { OrdersHeader } from "./components/orders-header";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/profile/orders">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Profile.orders",
  });
  return { title: t("metaTitle") };
}

export default async function OrdersPage({
  params,
}: PageProps<"/[locale]/profile/orders">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <OrdersHeader />
      <OrdersEmpty />
    </>
  );
}
