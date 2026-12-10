import type { routing } from "@/i18n/routing";

export type BookPageParams = PageProps<"/[locale]/books/[shop]/[book]">["params"];
export type Locale = (typeof routing.locales)[number];
