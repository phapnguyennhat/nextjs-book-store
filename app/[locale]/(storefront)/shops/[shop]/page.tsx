import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getStorefrontShop } from "@/lib/api/shop-server";

import { ShopCatalog } from "./components/shop-catalog";
import { ShopHeader } from "./components/shop-header";
import type { Locale } from "./lib/shop-page-params";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shops/[shop]">): Promise<Metadata> {
  const { locale, shop: slug } = await params;
  const shop = await getStorefrontShop(slug);
  if (!shop) notFound();

  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "ShopPage",
  });
  const href = `/shops/${slug}`;
  return {
    title: shop.name,
    description:
      shop.description?.trim().slice(0, 160) ||
      t("metaDescription", { shop: shop.name }),
    alternates: {
      canonical: getPathname({ href, locale: locale as Locale }),
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, getPathname({ href, locale: l })]),
      ),
    },
    openGraph: {
      title: shop.name,
      images: shop.logoUrl ? [shop.logoUrl] : undefined,
    },
  };
}

// Not async: shop is unknown at build time, so each section awaits params inside its own Suspense boundary.
export default function ShopPage({
  params,
}: PageProps<"/[locale]/shops/[shop]">) {
  return (
    <>
      <ShopHeader params={params} />
      <ShopCatalog params={params} />
    </>
  );
}
