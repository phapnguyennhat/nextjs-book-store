import { Suspense } from "react";

import type { ShopPageParams } from "../lib/shop-page-params";
import { ShopCatalogLoader } from "./shop-catalog-loader";
import { ShopCatalogSkeleton } from "./shop-catalog-skeleton";

/** Category tabs, sort and offset-paginated books. Suspense keeps params and URL query reads off the shell. */
export function ShopCatalog({ params }: { params: ShopPageParams }) {
  return (
    <Suspense fallback={<ShopCatalogSkeleton />}>
      <ShopCatalogLoader params={params} />
    </Suspense>
  );
}
