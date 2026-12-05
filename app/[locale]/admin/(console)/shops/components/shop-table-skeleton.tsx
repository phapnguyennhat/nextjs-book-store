import { Skeleton } from "@/components/ui/skeleton";

const ROWS = 5;

/** Placeholder with the toolbar's and table's shape, shown until the URL's search params are read. */
export function ShopTableSkeleton() {
  return (
    <section className="mt-6 flex flex-col gap-4" aria-hidden="true">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-10 w-full sm:max-w-sm" />
        <Skeleton className="h-10 w-full sm:w-48" />
      </div>
      <div className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <Skeleton className="h-5 w-full" />
        {Array.from({ length: ROWS }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    </section>
  );
}
