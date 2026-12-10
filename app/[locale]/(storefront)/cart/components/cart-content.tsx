"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCartItems, useCartSummary } from "@/hooks/use-cart";
import { useSession } from "@/hooks/use-session";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

import { gutter } from "../../lib/gutter";
import { groupCartItemsByShop } from "../lib/group-by-shop";
import { CartEmpty } from "./cart-empty";
import { CartShopGroup } from "./cart-shop-group";
import { CartSkeleton } from "./cart-skeleton";
import { CartSummaryCard } from "./cart-summary-card";
import { CartToolbar } from "./cart-toolbar";

const CART_PAGE_SIZE = 20;

/** Store-grouped cart items with cursor infinite scroll, selection controls, and order summary. */
export function CartContent() {
  const t = useTranslations("Cart");
  const te = useTranslations("Errors");
  const { user } = useSession();

  const summaryQuery = useCartSummary();
  const itemsQuery = useCartItems(true, CART_PAGE_SIZE);

  const items = itemsQuery.data?.pages.flatMap((page) => page.content);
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
        { rootMargin: "200px 0px" },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [canFetchMore, fetchNext],
  );

  if (user === null) return null;

  if (!user || itemsQuery.isPending || summaryQuery.isPending) {
    return (
      <section className={cn(gutter, "pb-16")}>
        <CartSkeleton />
      </section>
    );
  }

  if ((!items && itemsQuery.error) || (!summaryQuery.data && summaryQuery.error)) {
    const err = (!items && itemsQuery.error) || summaryQuery.error;
    return (
      <section className={cn(gutter, "pb-16")}>
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{t("loadError")}</AlertTitle>
          <AlertDescription className="flex flex-col gap-3">
            <span>{errorText(err, te)}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => {
                void itemsQuery.refetch();
                void summaryQuery.refetch();
              }}
            >
              {t("retry")}
            </Button>
          </AlertDescription>
        </Alert>
      </section>
    );
  }

  if (!items || items.length === 0 || !summaryQuery.data) {
    return (
      <section className={cn(gutter, "pb-16")}>
        <CartEmpty />
      </section>
    );
  }

  const groups = groupCartItemsByShop(items);
  const selectable = items.filter(
    (item) => item.available && item.quantity <= item.stock,
  );
  const allLoadedSelected =
    selectable.length > 0 && selectable.every((item) => item.selected);

  return (
    <section className={cn(gutter, "pb-16")}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <CartToolbar
            allSelected={allLoadedSelected}
            selectableCount={selectable.length}
            selectedCount={summaryQuery.data.selectedItemCount}
            totalCount={summaryQuery.data.itemCount}
          />

          {groups.map((group) => (
            <CartShopGroup key={group.key} group={group} />
          ))}

          {itemsQuery.isFetchingNextPage && (
            <div className="flex justify-center py-4">
              <Spinner className="size-5" aria-label={t("loading")} />
            </div>
          )}

          {itemsQuery.isFetchNextPageError && (
            <div className="flex justify-center py-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void itemsQuery.fetchNextPage()}
              >
                {t("retry")}
              </Button>
            </div>
          )}

          {more && (
            <div ref={sentinelRef} className="h-1" aria-hidden="true" />
          )}
        </div>

        <CartSummaryCard summary={summaryQuery.data} />
      </div>
    </section>
  );
}
