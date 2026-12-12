"use client";

import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCartSummary } from "@/hooks/use-cart";
import { Link } from "@/i18n/navigation";

/** The selected cart items' totals. Placing the order is the next feature, so the button waits. */
export function CheckoutSummary() {
  const t = useTranslations("Checkout.summary");
  const format = useFormatter();
  const { data: summary } = useCartSummary();
  const vnd = (n: number) => format.number(n, { style: "currency", currency: "VND" });

  return (
    <Card className="lg:sticky lg:top-28">
      <CardHeader>
        <CardTitle className="text-lg font-bold">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm tabular-nums">
        {!summary ? (
          <Skeleton className="h-16" />
        ) : summary.selectedItemCount === 0 ? (
          <p className="text-muted-foreground">
            {t("nothingSelected")}{" "}
            <Link href="/cart" className="underline underline-offset-4">
              {t("backToCart")}
            </Link>
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">{t("books")}</span>
              <span className="font-medium">{summary.selectedQuantity}</span>
            </div>
            {summary.selectedSavings > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">{t("savings")}</span>
                <span className="font-medium text-teal">−{vnd(summary.selectedSavings)}</span>
              </div>
            )}
            <Separator />
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">{t("total")}</span>
              <span className="text-xl font-extrabold">{vnd(summary.selectedSubtotal)}</span>
            </div>
          </>
        )}
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2">
        <Button type="button" size="lg" disabled>
          {t("placeOrder")}
        </Button>
        <p className="text-center text-xs text-muted-foreground">{t("comingSoon")}</p>
      </CardFooter>
    </Card>
  );
}
