import { Suspense } from "react";

import type { BookPageParams } from "../lib/book-page-params";
import { BookDescriptionContent } from "./book-description-content";

/** The seller's description; nothing while it loads (it sits below the overview's own fallback). */
export function BookDescription({ params }: { params: BookPageParams }) {
  return (
    <Suspense>
      <BookDescriptionContent params={params} />
    </Suspense>
  );
}
