import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { AdminShell } from "@/components/admin/admin-shell";
import type { routing } from "@/i18n/routing";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Admin console: sidebar shell, no storefront header or footer. */
export default async function AdminConsoleLayout({
  children,
  params,
}: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <AdminShell>{children}</AdminShell>;
}
