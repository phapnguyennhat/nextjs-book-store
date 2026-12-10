import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { gutter } from "../../../../lib/gutter";

/** Same grid as the overview, so nothing jumps when the book arrives. */
export function BookOverviewSkeleton() {
  return (
    <div
      aria-hidden="true"
      className={cn(gutter, "flex flex-col gap-6 py-8 lg:py-12")}
    >
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
          <Skeleton className="aspect-[2/3] rounded-[3px]" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="mt-4 h-9 w-40" />
        </div>
      </div>
    </div>
  );
}
