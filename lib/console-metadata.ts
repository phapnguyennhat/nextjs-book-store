import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { routing } from "@/i18n/routing";
import type messages from "@/messages/vi.json";

export type ConsoleSection = keyof (typeof messages)["Console"]["nav"];

/** Tab title for an admin or seller console section, e.g. "Shops · Thoth". */
export function consoleMetadata(section: ConsoleSection) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({
      locale: locale as (typeof routing.locales)[number],
      namespace: "Console",
    });
    return { title: t(`nav.${section}`) };
  };
}
