"use client";

import { useQueryStates } from "nuqs";

import type { ShopSort } from "@/lib/api/admin";

import { SEARCH_DELAY_MS, shopSearchParams } from "../lib/shop-search-params";
import { useDebouncedValue } from "./use-debounced-value";

/**
 * Search, status filter and sort, read from and written to the URL (?q=&status=&sort=&dir=), so a reload or a
 * shared link keeps them. `search` is the text as typed; `query` is what the API gets once typing pauses.
 */
export function useShopFilters() {
  const [params, setParams] = useQueryStates(shopSearchParams);
  const query = useDebouncedValue(params.q, SEARCH_DELAY_MS).trim();
  const sort: ShopSort | null = params.sort
    ? { key: params.sort, dir: params.dir }
    : null;

  return {
    search: params.q,
    query,
    status: params.status,
    sort,
    setSearch: (q: string) => setParams({ q: q || null }),
    setStatus: (status: typeof params.status) => setParams({ status }),
    setSort: (next: ShopSort | null) =>
      setParams({ sort: next?.key ?? null, dir: next?.dir ?? null }),
  };
}
