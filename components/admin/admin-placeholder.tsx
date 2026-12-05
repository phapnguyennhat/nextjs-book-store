import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { routing } from "@/i18n/routing";

type Section = "dashboard" | "shops" | "books" | "settings";

/** Tab title for an admin section, e.g. "Shops · Thoth". */
export function adminMetadata(section: Section) {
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

// shortcut: one stub for every section, replace per page as each gets real content.
export async function AdminPlaceholder({ section }: { section: Section }) {
  const t = await getTranslations("Admin");
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">
        {t(`nav.${section}`)}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("comingSoon")}</p>
    </>
  );
}
