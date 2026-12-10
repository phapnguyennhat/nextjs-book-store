import { Suspense } from "react";

import type { BookPageParams } from "../lib/book-page-params";
import { BookOverviewContent } from "./book-overview-content";
import { BookOverviewSkeleton } from "./book-overview-skeleton";

/** Breadcrumb, photos, title, seller and price. The book is read inside the boundary so the page shell prerenders. */
export function BookOverview({ params }: { params: BookPageParams }) {
  return (
    <Suspense fallback={<BookOverviewSkeleton />}>
      <BookOverviewContent params={params} />
    </Suspense>
  );
}
