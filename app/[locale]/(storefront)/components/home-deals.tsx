import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import { deals } from "../lib/catalog";
import { gutter } from "../lib/gutter";
import { BookShelf } from "./book-shelf";

/** Deals shelf on a muted band. */
export async function HomeDeals() {
  const t = await getTranslations("Home");

  return (
    <div className="border-t border-border bg-muted">
      <div className={cn(gutter, "py-12 lg:py-16")}>
        <BookShelf
          id="deals"
          title={t("deals")}
          books={deals}
          href="/books?sort=deals"
        />
      </div>
    </div>
  );
}
