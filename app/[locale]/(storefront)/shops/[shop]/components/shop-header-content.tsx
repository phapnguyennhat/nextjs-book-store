import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ShopLogo } from "@/components/storefront/shop-logo";
import { getStorefrontShop } from "@/lib/api/shop-server";
import { cn } from "@/lib/utils";

import { gutter } from "../../../lib/gutter";
import type { Locale, ShopPageParams } from "../lib/shop-page-params";
import { ShopBreadcrumb } from "./shop-breadcrumb";

export async function ShopHeaderContent({
  params,
}: {
  params: ShopPageParams;
}) {
  const { locale, shop: slug } = await params;
  setRequestLocale(locale as Locale);
  const shop = await getStorefrontShop(slug);
  if (!shop) notFound();

  const t = await getTranslations("ShopPage");

  return (
    <section
      aria-labelledby="shop-name"
      className="border-b border-border bg-card"
    >
      <div className={cn(gutter, "flex flex-col gap-6 py-6 lg:py-10")}>
        <ShopBreadcrumb name={shop.name} />
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <ShopLogo
            alt={t("logoAlt", { name: shop.name })}
            logoUrl={shop.logoUrl}
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1
              id="shop-name"
              className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl"
            >
              {shop.name}
            </h1>
            {shop.description && (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {shop.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
