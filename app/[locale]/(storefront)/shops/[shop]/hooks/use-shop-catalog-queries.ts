"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { listShopBooks, type ShopBookSort } from "@/lib/api/book";
import { listShopCategories } from "@/lib/api/shop";

import { PAGE_SIZE } from "../lib/shop-catalog-params";

const STALE_MS = 30 * 60_000; // refetch well before 1h presigned image links expire

export function useShopCategories(shopSlug: string) {
  const locale = useLocale();
  return useQuery({
    queryKey: ["shop-categories", shopSlug, locale],
    queryFn: () => listShopCategories(shopSlug, locale),
    staleTime: STALE_MS,
  });
}

export function useShopBooks(
  shopSlug: string,
  filters: { categoryId: number | null; sort: ShopBookSort; page: number },
) {
  const locale = useLocale();
  const zeroBasedPage = Math.max(0, filters.page - 1);
  return useQuery({
    queryKey: [
      "shop-books",
      shopSlug,
      filters.categoryId,
      filters.sort,
      zeroBasedPage,
      locale,
    ],
    queryFn: () =>
      listShopBooks(
        shopSlug,
        {
          categoryId: filters.categoryId,
          sort: filters.sort,
          page: zeroBasedPage,
          size: PAGE_SIZE,
        },
        locale,
      ),
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}
