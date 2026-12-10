"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

import { gutter } from "../../../lib/gutter";
import { useShopCatalogFilters } from "../hooks/use-shop-catalog-filters";
import {
  useShopBooks,
  useShopCategories,
} from "../hooks/use-shop-catalog-queries";
import { ShopBookGrid } from "./shop-book-grid";
import { ShopBookGridSkeleton } from "./shop-book-grid-skeleton";
import { ShopCatalogEmpty } from "./shop-catalog-empty";
import { ShopCategoryTabs } from "./shop-category-tabs";
import { ShopPagination } from "./shop-pagination";
import { ShopSortSelect } from "./shop-sort-select";

/** Category tabs, sort control, offset-paginated book grid. Reads URL via nuqs. */
export function ShopCatalogContent({ shopSlug }: { shopSlug: string }) {
  const t = useTranslations("ShopPage");
  const te = useTranslations("Errors");
  const sectionRef = React.useRef<HTMLElement>(null);
  const filters = useShopCatalogFilters();

  const categoriesQuery = useShopCategories(shopSlug);
  const booksQuery = useShopBooks(shopSlug, {
    categoryId: filters.categoryId,
    sort: filters.sort,
    page: filters.page,
  });

  const booksPage = booksQuery.data;
  const loadError = booksQuery.error
    ? errorText(booksQuery.error, te)
    : categoriesQuery.error
      ? errorText(categoriesQuery.error, te)
      : null;

  // Clamp out-of-range ?page= back to page 1 instead of stranding the user on an empty page.
  React.useEffect(() => {
    if (
      booksPage &&
      booksPage.page.totalPages > 0 &&
      filters.page > booksPage.page.totalPages
    ) {
      void filters.setPage(1);
    }
  }, [booksPage, filters]);

  const handlePage = (nextPage: number) => {
    void filters.setPage(nextPage);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    sectionRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section
      ref={sectionRef}
      className={cn(gutter, "flex scroll-mt-20 flex-col gap-6 py-8 lg:py-12")}
    >
      <div className="flex flex-col gap-4 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
        <ShopCategoryTabs
          categories={categoriesQuery.data}
          loading={categoriesQuery.isPending}
          value={filters.categoryId}
          onChange={(categoryId) => void filters.setCategory(categoryId)}
        />
        <div className="flex shrink-0 items-center justify-between gap-4 md:justify-end">
          {booksPage && (
            <p className="text-sm text-muted-foreground tabular-nums">
              {t("bookCount", { count: booksPage.page.totalElements })}
            </p>
          )}
          <ShopSortSelect
            value={filters.sort}
            onChange={(sort) => void filters.setSort(sort)}
          />
        </div>
      </div>

      {loadError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}

      {!booksPage ? (
        !loadError && <ShopBookGridSkeleton />
      ) : booksPage.content.length === 0 ? (
        <ShopCatalogEmpty
          filtered={filters.categoryId !== null}
          onShowAll={() => void filters.setCategory(null)}
        />
      ) : (
        <ShopBookGrid
          books={booksPage.content}
          dimmed={booksQuery.isPlaceholderData && booksQuery.isFetching}
        />
      )}

      {booksPage && booksPage.page.totalPages > 1 && (
        <div className="pt-4">
          <ShopPagination
            current={booksPage.page.number + 1}
            total={booksPage.page.totalPages}
            onPage={handlePage}
          />
        </div>
      )}
    </section>
  );
}
