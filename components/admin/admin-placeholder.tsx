import { getTranslations } from "next-intl/server";

import type { AdminSection } from "@/lib/admin-metadata";

// shortcut: one stub for every section, replace per page as each gets real content.
export async function AdminPlaceholder({ section }: { section: AdminSection }) {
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
