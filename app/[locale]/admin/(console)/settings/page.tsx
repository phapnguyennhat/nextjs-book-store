import { setRequestLocale } from "next-intl/server";

import { ConsolePlaceholder } from "@/components/console/console-placeholder";
import { consoleMetadata } from "@/lib/console-metadata";
import type { routing } from "@/i18n/routing";

export const generateMetadata = consoleMetadata("settings");

export default async function AdminSettingsPage({
  params,
}: PageProps<"/[locale]/admin/settings">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <ConsolePlaceholder section="settings" />;
}
