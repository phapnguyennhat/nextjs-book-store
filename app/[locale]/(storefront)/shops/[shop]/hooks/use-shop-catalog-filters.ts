"use client";

import { useQueryStates } from "nuqs";

import type { ShopBookSort } from "@/lib/api/book";

import { shopCatalogParams } from "../lib/shop-catalog-params";

/**
 * Category tab, sort order and 1-based page number, synced with the URL (?category=&sort=&page=).
 * Changing category or sort resets the page back to 1.
 */
export function useShopCatalogFilters() {
  const [params, setParams] = useQueryStates(shopCatalogParams);
  const page = Math.max(1, params.page);

  return {
    categoryId: params.category,
    sort: params.sort,
    page,
    setCategory: (category: number | null) =>
      setParams({ category, page: null }),
    setSort: (sort: ShopBookSort) =>
      setParams({ sort: sort === "newest" ? null : sort, page: null }),
    setPage: (next: number) => setParams({ page: next <= 1 ? null : next }),
  };
}
