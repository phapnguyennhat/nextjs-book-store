import { ArrowRightIcon } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ShopLogo } from "@/components/storefront/shop-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getStorefrontBook } from "@/lib/api/book-server";
import { cn } from "@/lib/utils";

import { gutter } from "../../../../lib/gutter";
import type { BookPageParams, Locale } from "../lib/book-page-params";

export async function BookShopContent({ params }: { params: BookPageParams }) {
  const { locale, shop, book: slug } = await params;
  setRequestLocale(locale as Locale);
  // Same cached call as the overview: one backend request per page.
  const book = await getStorefrontBook(shop, slug);
  if (!book) return null;

  const t = await getTranslations("BookPage");
  const shopHref = `/shops/${book.shop.slug}`;

  return (
    <section aria-labelledby="book-shop" className="border-t border-border">
      <div className={cn(gutter, "py-6 lg:py-8")}>
        <Card>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <Link
                href={shopHref}
                aria-hidden="true"
                tabIndex={-1}
                className="shrink-0"
              >
                <ShopLogo
                  alt=""
                  logoUrl={book.shop.logoUrl}
                  className="size-14 p-1 sm:size-16"
                />
              </Link>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {t("shopSection")}
                </span>
                <Link
                  id="book-shop"
                  href={shopHref}
                  className="truncate text-base font-bold text-foreground underline-offset-4 hover:text-teal hover:underline sm:text-lg"
                >
                  {book.shop.name}
                </Link>
              </div>
            </div>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={shopHref} />}
              className="w-full shrink-0 sm:w-auto"
            >
              {t("visitShop")}
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
