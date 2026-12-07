import { setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";
import { consoleMetadata } from "@/lib/console-metadata";

import { ShopsHeader } from "./components/shops-header";
import { ShopSummaryCards } from "./components/shop-summary-cards";
import { ShopTable } from "./components/shop-table";

export const generateMetadata = consoleMetadata("shops");

export default async function AdminShopsPage({
  params,
}: PageProps<"/[locale]/admin/shops">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <ShopsHeader />
      <ShopSummaryCards />
      <ShopTable />
    </>
  );
}
