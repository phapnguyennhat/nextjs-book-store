import { parseAsInteger, parseAsStringLiteral } from "nuqs";

import { SHOP_BOOK_SORTS } from "@/lib/api/book";

/** URL query parameters of the shop detail catalog (?category=&sort=&page=). */
export const shopCatalogParams = {
  category: parseAsInteger,
  sort: parseAsStringLiteral(SHOP_BOOK_SORTS).withDefault("newest"),
  page: parseAsInteger.withDefault(1),
};

/** Divisible by 2, 3, 4 and 6 so every grid breakpoint ends in full rows. */
export const PAGE_SIZE = 24;
