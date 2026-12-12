"use client";

import { BookOpenIcon, Trash2Icon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";

import { QuantityStepper } from "@/components/storefront/quantity-stepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useRemoveCartItem, useUpdateCartItem } from "@/hooks/use-cart";
import { Link } from "@/i18n/navigation";
import type { CartItem } from "@/lib/api/cart";
import { errorText } from "@/lib/api/error-text";
import { cn } from "@/lib/utils";

/** One book row inside a bookstore's cart group: selection checkbox, cover, details, quantity stepper, remove. */
export function CartItemRow({ item }: { item: CartItem }) {
  const t = useTranslations("Cart");
  const te = useTranslations("Errors");
  const format = useFormatter();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();

  const vnd = (n: number) =>
    format.number(n, { style: "currency", currency: "VND" });
  const unitPrice = item.discountedPrice ?? item.price;
  const overStock = item.available && item.quantity > item.stock;
  const canSelect = item.available && !overStock;
  const busy = update.isPending || remove.isPending;
  const bookHref = item.bookSlug
    ? `/books/${item.shopSlug}/${item.bookSlug}`
    : "/cart";

  async function toggleSelected(checked: boolean) {
    try {
      await update.mutateAsync({ itemId: item.id, patch: { selected: checked } });
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  async function changeQuantity(quantity: number) {
    try {
      await update.mutateAsync({ itemId: item.id, patch: { quantity } });
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  async function handleRemove() {
    try {
      await remove.mutateAsync(item.id);
      toast.success(t("removedItem"));
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 sm:gap-4",
        !item.available && "opacity-70",
      )}
    >
      <div className="pt-1">
        <Checkbox
          checked={item.selected}
          disabled={!canSelect || busy}
          aria-label={t("chooseItem", { title: item.title })}
          onCheckedChange={(checked) => void toggleSelected(checked)}
        />
      </div>

      <Link
        href={bookHref}
        className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-[3px] bg-muted ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-20"
      >
        {item.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- presigned S3 link
          <img
            src={item.coverUrl}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <BookOpenIcon aria-hidden="true" className="size-5" />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <Link
            href={bookHref}
            className="line-clamp-2 text-sm font-semibold text-foreground underline-offset-4 hover:text-teal hover:underline focus-visible:underline focus-visible:outline-none sm:text-base"
          >
            {item.title}
          </Link>
          <p className="truncate text-xs text-muted-foreground">{item.author}</p>

          <div className="mt-1 flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold">{vnd(unitPrice)}</span>
            {item.discountedPrice !== null && (
              <s className="text-xs text-muted-foreground">{vnd(item.price)}</s>
            )}
          </div>

          {!item.available && (
            <Badge variant="destructive" className="mt-1">
              {t("unavailable")}
            </Badge>
          )}
          {overStock && (
            <Badge variant="destructive" className="mt-1">
              {t("lowStock", { count: item.stock })}
            </Badge>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="flex items-center gap-2">
            <QuantityStepper
              size="sm"
              value={item.quantity}
              max={Math.max(1, item.stock)}
              disabled={!item.available || busy}
              onChange={(next) => void changeQuantity(next)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              aria-label={t("removeItem", { title: item.title })}
              onClick={() => void handleRemove()}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2Icon aria-hidden="true" />
            </Button>
          </div>
          <p className="text-sm font-bold tabular-nums sm:text-base">
            {vnd(unitPrice * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}
