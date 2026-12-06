import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import { newArrivals, suggested } from "../lib/catalog";
import { gutter } from "../lib/gutter";
import { BookShelf } from "./book-shelf";
import { HomeCategories } from "./home-categories";

/** Suggested, the genre sheet, and new arrivals, on paper. */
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
      <HomeCategories />
      <BookShelf
        id="new"
        title={t("newArrivals")}
        books={newArrivals}
        href="/books?sort=new"
      />
    </div>
  );
}
