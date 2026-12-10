"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";

import { listBookFeed, type Shelf } from "@/lib/api/book";
import { errorText } from "@/lib/api/error-text";

import { useLoadMore } from "../hooks/use-load-more";
import { shelfItem } from "../lib/shelf-item";
import { BookCard } from "@/components/storefront/book-card";
import { HomeCarousel } from "./home-carousel";

const SHELF_SIZE = 12;

/**
 * A carousel of books: just over two on phones, three on tablets, six from lg. Infinite: scrolling near the end loads
 * the next slice by cursor. Renders nothing when the shelf is empty. Loaded in the browser: cover links are presigned
 * for an hour, too short for a cached page.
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
  const query = useInfiniteQuery({
    queryKey: ["book-feed", shelf, locale],
    queryFn: ({ pageParam }) =>
      listBookFeed(shelf, pageParam, SHELF_SIZE, locale),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    staleTime: 30 * 60_000, // refetch well before the cover links expire
  });
  // A failed next slice stops the scroll (no retry loop); a refetch, e.g. on window focus, resumes it.
  const more = query.hasNextPage && !query.isFetchNextPageError;
  const loadMore = useLoadMore(
    () => void query.fetchNextPage(),
    more && !query.isFetchingNextPage,
  );
  const books = query.data?.pages.flatMap((page) => page.content);

  if (books?.length === 0) return null;

  const placeholder = (
    <span className="block rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
      <span className="block aspect-[2/3] animate-pulse bg-muted" />
    </span>
  );

  return (
    <HomeCarousel id={id} title={title} href={href}>
      {books ? (
        <>
          {books.map((book) => (
            <li key={book.id} className={shelfItem}>
              <BookCard book={book} />
            </li>
          ))}
          {more && (
            // The next slice's stand-in; reaching it loads the slice.
            <li ref={loadMore} className={shelfItem} aria-hidden="true">
              {placeholder}
            </li>
          )}
        </>
      ) : query.error ? (
        <li className="basis-full">
          <p className="text-sm text-muted-foreground">
            {errorText(query.error, te)}
          </p>
        </li>
      ) : (
        Array.from({ length: 6 }, (_, i) => (
          <li key={i} className={shelfItem} aria-hidden="true">
            {placeholder}
          </li>
        ))
      )}
    </HomeCarousel>
  );
}
