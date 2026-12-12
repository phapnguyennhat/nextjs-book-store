import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { AddressList } from "./components/address-list";
import { AddressesHeader } from "./components/addresses-header";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/profile/addresses">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Profile.addresses",
  });
  return { title: t("metaTitle") };
}

export default async function AddressesPage({
  params,
}: PageProps<"/[locale]/profile/addresses">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <AddressesHeader />
      <AddressList />
    </>
  );
}
