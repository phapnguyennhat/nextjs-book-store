"use client";

import * as React from "react";
import { ShoppingBagIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { headerIconButton } from "@/components/site/header-icon-button";
import { HeaderCartItem } from "@/components/site/header-cart-item";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCartItems, useCartSummary } from "@/hooks/use-cart";
import { useSession } from "@/hooks/use-session";
import { Link } from "@/i18n/navigation";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

const POPOVER_PAGE_SIZE = 8;

/** Header cart icon with live badge and hover popover showing cursor-paginated infinite scroll. */
export function HeaderCart() {
  const th = useTranslations("Header");
  const tc = useTranslations("Cart");
  const te = useTranslations("Errors");
  const format = useFormatter();
  const { user } = useSession();
  const [open, setOpen] = React.useState(false);

  const summary = useCartSummary();
  const count = user ? (summary.data?.totalQuantity ?? 0) : 0;

  const itemsQuery = useCartItems(open, POPOVER_PAGE_SIZE);
  const items = itemsQuery.data?.pages.flatMap((page) => page.content);

  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const more = itemsQuery.hasNextPage && !itemsQuery.isFetchNextPageError;
  const canFetchMore = more && !itemsQuery.isFetchingNextPage;
  const fetchNext = itemsQuery.fetchNextPage;

  const sentinelRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !canFetchMore) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) void fetchNext();
        },
        { root: scrollRef.current, rootMargin: "0px 0px 80px 0px" },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [canFetchMore, fetchNext],
  );

  if (!user) {
    return (
      <Link
        href="/sign-in?next=%2Fcart"
        aria-label={th("cart", { count: 0 })}
        className={headerIconButton}
      >
        <ShoppingBagIcon aria-hidden="true" className="size-5" />
      </Link>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        openOnHover
        delay={150}
        closeDelay={200}
        nativeButton={false}
        render={<Link href="/cart" />}
        aria-label={th("cart", { count })}
        onClick={() => setOpen(false)}
        className={cn(headerIconButton, "relative")}
      >
        <ShoppingBagIcon aria-hidden="true" className="size-5" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] leading-none font-bold text-night tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={8} className="w-80 gap-0 p-0 sm:w-96">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <p className="text-sm font-semibold">{tc("hoverTitle")}</p>
          <span className="text-xs text-muted-foreground tabular-nums">
            {tc("itemCount", { count })}
          </span>
        </div>
        <Separator />

        <div
          ref={scrollRef}
          className="flex max-h-80 flex-col gap-1 overflow-y-auto overscroll-contain p-2"
        >
          {items ? (
            items.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {tc("emptyTitle")}
              </p>
            ) : (
              <>
                {items.map((item) => (
                  <HeaderCartItem
                    key={item.id}
                    item={item}
                    onNavigate={() => setOpen(false)}
                  />
                ))}
                {itemsQuery.isFetchingNextPage && (
                  <div className="flex justify-center py-2">
                    <Spinner className="size-4" aria-label={tc("loading")} />
                  </div>
                )}
                {itemsQuery.isFetchNextPageError && (
                  <div className="flex justify-center py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void itemsQuery.fetchNextPage()}
                    >
                      {tc("retry")}
                    </Button>
                  </div>
                )}
                {more && (
                  <div
                    ref={sentinelRef}
                    className="h-1 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </>
            )
          ) : itemsQuery.error ? (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <p className="text-sm text-muted-foreground">
                {errorText(itemsQuery.error, te)}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void itemsQuery.refetch()}
              >
                {tc("retry")}
              </Button>
            </div>
          ) : (
            Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex items-start gap-3 p-2">
                <Skeleton className="aspect-[2/3] w-11 shrink-0 rounded-[3px]" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))
          )}
        </div>

        {items && items.length > 0 && (
          <>
            <Separator />
            <div className="flex flex-col gap-3 p-3">
              {summary.data && summary.data.selectedItemCount > 0 && (
                <div className="flex items-baseline justify-between gap-2 text-sm tabular-nums">
                  <span className="text-muted-foreground">
                    {tc("selectedSummary", {
                      count: summary.data.selectedQuantity,
                    })}
                  </span>
                  <span className="font-bold">
                    {format.number(summary.data.selectedSubtotal, {
                      style: "currency",
                      currency: "VND",
                    })}
                  </span>
                </div>
              )}
              <Button
                nativeButton={false}
                render={<Link href="/cart" />}
                onClick={() => setOpen(false)}
                className="w-full"
              >
                {tc("viewCart")}
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
