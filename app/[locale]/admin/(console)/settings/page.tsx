import { setRequestLocale } from "next-intl/server";

import {
  AdminPlaceholder,
  adminMetadata,
} from "@/components/admin/admin-placeholder";
import type { routing } from "@/i18n/routing";

export const generateMetadata = adminMetadata("settings");

export default async function AdminSettingsPage({
  params,
}: PageProps<"/[locale]/admin/settings">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <AdminPlaceholder section="settings" />;
}
