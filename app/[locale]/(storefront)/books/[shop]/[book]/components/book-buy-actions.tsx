"use client";

import * as React from "react";
import { ShoppingCartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { QuantityStepper } from "./quantity-stepper";

/**
 * Quantity, Add to cart and Buy now. Disabled when out of stock.
 * shortcut: both buttons only show a "coming soon" toast; wire them to the cart API (and Buy now to checkout)
 * once the cart module exists.
 */
export function BookBuyActions({ stock }: { stock: number }) {
  const t = useTranslations("BookPage");
  const [quantity, setQuantity] = React.useState(1);
  const soldOut = stock <= 0;
  const comingSoon = () => toast.info(t("cartComingSoon"));

  return (
    <div className="flex flex-col gap-4">
      {!soldOut && (
        <QuantityStepper
          value={quantity}
          max={stock}
          onChange={setQuantity}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={soldOut}
          onClick={comingSoon}
        >
          <ShoppingCartIcon aria-hidden="true" data-icon="inline-start" />
          {t("addToCart")}
        </Button>
        <Button type="button" size="lg" disabled={soldOut} onClick={comingSoon}>
          {t("buyNow")}
        </Button>
      </div>
    </div>
  );
}
