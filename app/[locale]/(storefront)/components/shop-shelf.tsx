"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";

import { errorText } from "@/lib/api/error-text";
import { listShopFeed } from "@/lib/api/shop";

import { useLoadMore } from "../hooks/use-load-more";
import { shelfItem } from "../lib/shelf-item";
import { HomeCarousel } from "./home-carousel";
import { ShopCard } from "./shop-card";

const SHELF_SIZE = 12;

/**
 * A carousel of stores, sized like the book shelves. Infinite: scrolling near the end loads the next slice by cursor.
 * Renders nothing when there are none. Loaded in the browser: logo links are presigned for an hour, too short for a
 * cached page.
 */
export function ShopShelf({
  id,
  title,
  href,
}: {
  id: string;
  title: string;
  href: string;
}) {
  const te = useTranslations("Errors");
  const locale = useLocale();
  const query = useInfiniteQuery({
    queryKey: ["shop-feed", locale],
    queryFn: ({ pageParam }) => listShopFeed(pageParam, SHELF_SIZE, locale),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    staleTime: 30 * 60_000, // refetch well before the logo links expire
  });
  // A failed next slice stops the scroll (no retry loop); a refetch, e.g. on window focus, resumes it.
  const more = query.hasNextPage && !query.isFetchNextPageError;
  const loadMore = useLoadMore(
    () => void query.fetchNextPage(),
    more && !query.isFetchingNextPage,
  );
  const shops = query.data?.pages.flatMap((page) => page.content);

  if (shops?.length === 0) return null;

  const placeholder = (
    <span className="block rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
      <span className="block aspect-square animate-pulse bg-muted" />
    </span>
  );

  return (
    <HomeCarousel id={id} title={title} href={href}>
      {shops ? (
        <>
          {shops.map((shop) => (
            <li key={shop.id} className={shelfItem}>
              <ShopCard shop={shop} />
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
