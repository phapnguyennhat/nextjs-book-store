import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";
import { BookShelf } from "./book-shelf";

/** Deals shelf on a muted band; the band goes too when the shelf renders nothing. */
export async function HomeDeals() {
  const t = await getTranslations("Home");

  return (
    <div className="border-t border-border bg-muted not-has-[section]:hidden">
      <div className={cn(gutter, "py-12 lg:py-16")}>
        <BookShelf
          id="deals"
          shelf="DEALS"
          title={t("deals")}
          href="/books?sort=deals"
        />
      </div>
    </div>
  );
}
