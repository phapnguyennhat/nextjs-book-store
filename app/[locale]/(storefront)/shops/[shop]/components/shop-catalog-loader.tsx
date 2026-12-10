import { setRequestLocale } from "next-intl/server";

import type { Locale, ShopPageParams } from "../lib/shop-page-params";
import { ShopCatalogContent } from "./shop-catalog-content";

/** Awaits params inside Suspense so the page shell prerenders while URL params stream in. */
export async function ShopCatalogLoader({
  params,
}: {
  params: ShopPageParams;
}) {
  const { locale, shop } = await params;
  setRequestLocale(locale as Locale);

  return <ShopCatalogContent shopSlug={shop} />;
}
