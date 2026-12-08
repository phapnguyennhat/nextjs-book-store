import { setRequestLocale } from "next-intl/server";

import { consoleMetadata } from "@/lib/console-metadata";
import type { routing } from "@/i18n/routing";

import { ShopProfileDetails } from "./components/shop-profile-details";
import { ShopLogoCard } from "./components/shop-logo-card";
import { ShopProfileHeader } from "./components/shop-profile-header";

export const generateMetadata = consoleMetadata("profile");

export default async function SellerProfilePage({
  params,
}: PageProps<"/[locale]/seller/profile">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <ShopProfileHeader />
      <ShopLogoCard />
      <ShopProfileDetails />
    </>
  );
}
