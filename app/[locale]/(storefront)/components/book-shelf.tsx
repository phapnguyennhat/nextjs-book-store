"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";

import { listStorefrontBooks, type Shelf } from "@/lib/api/book";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

import { BookCard } from "./book-card";
import { carouselItem, HomeCarousel } from "./home-carousel";

const SHELF_SIZE = 12;

// six fill the row from lg: (100% - 5 gaps of 1.5rem) / 6
const item = cn(
  carouselItem,
  "basis-[44%] sm:basis-[29%] lg:basis-[calc((100%-7.5rem)/6)]",
);

/**
 * A carousel of books: just over two on phones, three on tablets, six from lg. Renders nothing when the shelf is
 * empty. Loaded in the browser: cover links are presigned for an hour, too short for a cached page.
 */
export function BookShelf({
  id,
  shelf,
  title,
  href,
}: {
  id: string;
  shelf: Shelf;
  title: string;
  href: string;
}) {
  const te = useTranslations("Errors");
  const locale = useLocale();
  const query = useQuery({
    queryKey: ["storefront-books", shelf],
    queryFn: () => listStorefrontBooks(shelf, SHELF_SIZE, locale),
    staleTime: 30 * 60_000, // refetch well before the cover links expire
  });

  if (query.data?.content.length === 0) return null;

  return (
    <HomeCarousel id={id} title={title} href={href}>
      {query.error ? (
        <li className="basis-full">
          <p className="text-sm text-muted-foreground">
            {errorText(query.error, te)}
          </p>
        </li>
      ) : query.data ? (
        query.data.content.map((book) => (
          <li key={book.id} className={item}>
            <BookCard book={book} />
          </li>
        ))
      ) : (
        Array.from({ length: 6 }, (_, i) => (
          <li key={i} className={item} aria-hidden="true">
            <span className="block rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
              <span className="block aspect-[2/3] animate-pulse bg-muted" />
            </span>
          </li>
        ))
      )}
    </HomeCarousel>
  );
}
