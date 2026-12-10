import { Suspense } from "react";

import type { ShopPageParams } from "../lib/shop-page-params";
import { ShopHeaderContent } from "./shop-header-content";
import { ShopHeaderSkeleton } from "./shop-header-skeleton";

/** Shop identity band (breadcrumb, logo, name, verification). Boundary lets the page shell prerender. */
export function ShopHeader({ params }: { params: ShopPageParams }) {
  return (
    <Suspense fallback={<ShopHeaderSkeleton />}>
      <ShopHeaderContent params={params} />
    </Suspense>
  );
}
