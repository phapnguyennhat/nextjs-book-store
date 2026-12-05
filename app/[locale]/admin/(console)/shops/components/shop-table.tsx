import { Suspense } from "react";

import { ShopTableContent } from "./shop-table-content";
import { ShopTableSkeleton } from "./shop-table-skeleton";

/**
 * The URL-driven table section. ShopTableContent reads search params, which exist only in the browser, so this
 * boundary keeps the rest of the page prerendered and shows the skeleton until the URL is read.
 */
export function ShopTable() {
  return (
    <Suspense fallback={<ShopTableSkeleton />}>
      <ShopTableContent />
    </Suspense>
  );
}
