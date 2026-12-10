"use client";

import * as React from "react";
import { BadgeCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useUpdateCartSelection } from "@/hooks/use-cart";
import { Link } from "@/i18n/navigation";
import { errorText } from "@/lib/api/error-text";

import type { CartShopGroup } from "../lib/group-by-shop";
import { CartItemRow } from "./cart-item-row";

/** All cart items from one bookstore, with a store-level checkbox to choose them together. */
export function CartShopGroup({ group }: { group: CartShopGroup }) {
  const t = useTranslations("Cart");
  const te = useTranslations("Errors");
  const select = useUpdateCartSelection();

  const selectable = group.items.filter(
    (item) => item.available && item.quantity <= item.stock,
  );
  const allSelected =
    selectable.length > 0 && selectable.every((item) => item.selected);

  async function toggleShop(checked: boolean) {
    if (group.shopId === null) return;
    try {
      await select.mutateAsync({ selected: checked, shopId: group.shopId });
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <Checkbox
            checked={allSelected}
            disabled={
              selectable.length === 0 ||
              group.shopId === null ||
              select.isPending
            }
            aria-label={t("chooseShop", { shop: group.shopName })}
            onCheckedChange={(checked) => void toggleShop(checked)}
          />
          {group.shopSlug ? (
            <Link
              href={`/shops/${group.shopSlug}`}
              className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-teal underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
            >
              <BadgeCheckIcon aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{group.shopName}</span>
            </Link>
          ) : (
            <span className="truncate text-sm font-bold">{group.shopName}</span>
          )}
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">
          {t("shopOrderHint")}
        </span>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {group.items.map((item, index) => (
          <React.Fragment key={item.id}>
            {index > 0 && <Separator />}
            <CartItemRow item={item} />
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  );
}
