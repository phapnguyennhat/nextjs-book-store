import { setRequestLocale } from "next-intl/server";

import { AdminPlaceholder } from "@/components/admin/admin-placeholder";
import { adminMetadata } from "@/lib/admin-metadata";
import type { routing } from "@/i18n/routing";

export const generateMetadata = adminMetadata("dashboard");

export default async function AdminDashboardPage({
  params,
}: PageProps<"/[locale]/admin/dashboard">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <AdminPlaceholder section="dashboard" />;
}
