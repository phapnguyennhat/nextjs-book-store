import { setRequestLocale } from "next-intl/server";

import { ConsolePlaceholder } from "@/components/console/console-placeholder";
import { consoleMetadata } from "@/lib/console-metadata";
import type { routing } from "@/i18n/routing";

export const generateMetadata = consoleMetadata("orders");

export default async function SellerOrdersPage({
  params,
}: PageProps<"/[locale]/seller/orders">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <ConsolePlaceholder section="orders" />;
}
