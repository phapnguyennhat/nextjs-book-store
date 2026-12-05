import { getTranslations } from "next-intl/server";

import { BookShelf } from "@/components/home/book-shelf";
import { deals } from "@/lib/mock/catalog";
import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";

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
