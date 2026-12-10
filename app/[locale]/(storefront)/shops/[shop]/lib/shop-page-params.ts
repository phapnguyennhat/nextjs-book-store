import type { routing } from "@/i18n/routing";

export type ShopPageParams = PageProps<"/[locale]/shops/[shop]">["params"];
export type Locale = (typeof routing.locales)[number];
