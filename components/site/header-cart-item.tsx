"use client";

import { BookOpenIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import type { CartItem } from "@/lib/api/cart";
import { cn } from "@/lib/utils";

/** Compact row for one book inside the header cart hover popover. */
export function HeaderCartItem({
  item,
  onNavigate,
}: {
  item: CartItem;
  onNavigate: () => void;
}) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const unitPrice = item.discountedPrice ?? item.price;
  const href = item.bookSlug
    ? `/books/${item.shopSlug}/${item.bookSlug}`
    : "/cart";

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex items-start gap-3 rounded-md p-2 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
        !item.available && "opacity-65",
      )}
    >
      <div className="aspect-[2/3] w-11 shrink-0 overflow-hidden rounded-[3px] bg-muted ring-1 ring-border">
        {item.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- presigned S3 link
          <img
            src={item.coverUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <BookOpenIcon aria-hidden="true" className="size-4" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-medium text-foreground">
          {item.title}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {item.shopName}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2 tabular-nums">
          <span className="text-xs font-semibold text-foreground">
            {format.number(unitPrice, { style: "currency", currency: "VND" })}
          </span>
          <span className="text-xs text-muted-foreground">
            {t("quantityShort", { count: item.quantity })}
          </span>
        </div>
        {!item.available && (
          <Badge variant="destructive" className="mt-1">
            {t("unavailable")}
          </Badge>
        )}
      </div>
    </Link>
  );
}
