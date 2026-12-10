import { Skeleton } from "@/components/ui/skeleton";

/** Grid of book jacket placeholders matching ShopBookGrid. */
export function ShopBookGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-6"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
            <Skeleton className="aspect-[2/3] rounded-[3px]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="mt-1 h-5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
