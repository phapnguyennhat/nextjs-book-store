import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { gutter } from "../../../lib/gutter";

/** Same height and rhythm as ShopHeaderContent so the layout doesn't jump. */
export function ShopHeaderSkeleton() {
  return (
    <div aria-hidden="true" className="border-b border-border bg-card">
      <div className={cn(gutter, "flex flex-col gap-6 py-6 lg:py-10")}>
        <Skeleton className="h-4 w-48" />
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="size-20 shrink-0 rounded-[3px] bg-moon p-1.5 ring-1 ring-border sm:size-24">
            <Skeleton className="size-full rounded-[3px]" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-56 sm:w-72" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}
