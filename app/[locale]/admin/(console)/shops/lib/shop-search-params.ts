import { parseAsString, parseAsStringLiteral } from "nuqs";

import { SHOP_FILTERS, SHOP_SORT_KEYS } from "@/lib/api/admin";

/** URL query parameters of the shops page. Unknown values (e.g. ?status=foo) parse to null, i.e. no filter. */
export const shopSearchParams = {
  q: parseAsString.withDefault(""),
  status: parseAsStringLiteral(SHOP_FILTERS),
  sort: parseAsStringLiteral(SHOP_SORT_KEYS),
  dir: parseAsStringLiteral(["asc", "desc"] as const).withDefault("asc"),
};

export const PAGE_SIZE = 10;
export const SEARCH_MAX = 100; // backend: @Size(max = 100)
export const SEARCH_DELAY_MS = 300;
