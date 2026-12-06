import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { routing } from "@/i18n/routing";

export type AdminSection =
  "dashboard" | "shops" | "books" | "categories" | "settings";

/** Tab title for an admin section, e.g. "Shops · Thoth". */
export function adminMetadata(section: AdminSection) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({
      locale: locale as (typeof routing.locales)[number],
      namespace: "Admin",
    });
    return { title: t(`nav.${section}`) };
  };
}
