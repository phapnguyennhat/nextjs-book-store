import { Suspense } from "react";

import type { BookPageParams } from "../lib/book-page-params";
import { BookShopContent } from "./book-shop-content";

/** Store card linking to the seller's shop page; sits inside Suspense so the page shell prerenders. */
export function BookShop({ params }: { params: BookPageParams }) {
  return (
    <Suspense>
      <BookShopContent params={params} />
    </Suspense>
  );
}
