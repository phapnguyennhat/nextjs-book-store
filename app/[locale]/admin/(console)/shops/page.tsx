import { setRequestLocale } from "next-intl/server";

import { adminMetadata } from "@/components/admin/admin-placeholder";
import { AdminShops } from "@/components/admin/admin-shops";
import type { routing } from "@/i18n/routing";

export const generateMetadata = adminMetadata("shops");

export default async function AdminShopsPage({
  params,
}: PageProps<"/[locale]/admin/shops">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <AdminShops />;
}
