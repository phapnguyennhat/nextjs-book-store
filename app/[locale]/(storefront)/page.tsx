import { setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { HomeDeals } from "./components/home-deals";
import { HomeHero } from "./components/home-hero";
import { HomeSellInvite } from "./components/home-sell-invite";
import { HomeShelves } from "./components/home-shelves";
import { HomeStores } from "./components/home-stores";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <HomeHero />
      <HomeShelves />
      <HomeDeals />
      <HomeStores />
      <HomeSellInvite />
    </>
  );
}
