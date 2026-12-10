import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { gutter } from "../../../lib/gutter";
import { ShopBookGridSkeleton } from "./shop-book-grid-skeleton";

/** Toolbar + book grid placeholder while the shop catalog streams in. */
export function ShopCatalogSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(gutter, "flex flex-col gap-6 py-8 lg:py-12")}
    >
      <div className="flex flex-col gap-4 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-52" />
      </div>
      <ShopBookGridSkeleton />
    </div>
  );
}
