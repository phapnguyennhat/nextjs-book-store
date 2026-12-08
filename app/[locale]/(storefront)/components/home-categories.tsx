"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";

import { listPublicCategories } from "@/lib/api/category";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

import { GenreStamp } from "./genre-stamp";
import { carouselItem, HomeCarousel } from "./home-carousel";

const item = cn(
  carouselItem,
  // From lg, 6 stamps plus a slice of the 7th, so the row visibly scrolls.
  "basis-[38%] sm:basis-[23%] lg:basis-[calc((100%-9rem)/6.4)]",
);

/**
 * The genre sheet as a carousel of stamps. Loaded in the browser: image links are presigned for an hour,
 * too short for a cached page.
 */
export function HomeCategories() {
  const t = useTranslations("Home");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: () => listPublicCategories(locale),
    staleTime: 30 * 60_000, // refetch well before the image links expire
  });

  return (
    <HomeCarousel id="genres" title={t("browseGenres")} href="/categories">
      {query.error ? (
        <li className="basis-full">
          <p className="text-sm text-muted-foreground">
            {errorText(query.error, te)}
          </p>
        </li>
      ) : query.data ? (
        query.data.map((category, i) => (
          <li key={category.id} className={item}>
            <GenreStamp
              category={category}
              name={locale === "vi" ? category.nameVi : category.nameEn}
              index={i}
            />
          </li>
        ))
      ) : (
        Array.from({ length: 6 }, (_, i) => (
          <li key={i} className={item} aria-hidden="true">
            <span className="stamp-perforated block bg-secondary p-2">
              <span className="block aspect-[2/3] animate-pulse bg-muted" />
            </span>
          </li>
        ))
      )}
    </HomeCarousel>
  );
}
