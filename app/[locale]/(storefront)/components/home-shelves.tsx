import { getTranslations } from "next-intl/server";

import { BookShelf } from "@/components/home/book-shelf";
import { newArrivals, suggested } from "@/lib/mock/catalog";
import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";

/** Suggested and new arrivals, on paper. */
export async function HomeShelves() {
  const t = await getTranslations("Home");

  return (
    <div
      className={cn(gutter, "flex flex-col gap-14 py-12 lg:gap-20 lg:py-16")}
    >
      <BookShelf
        id="suggested"
        title={t("suggested")}
        books={suggested}
        href="/books?sort=suggested"
        note={t("sampleNote")}
      />
      <BookShelf
        id="new"
        title={t("newArrivals")}
        books={newArrivals}
        href="/books?sort=new"
      />
    </div>
  );
}
