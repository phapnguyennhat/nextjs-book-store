"use client";

import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "@/i18n/navigation";
import type { CartSummary } from "@/lib/api/cart";

/** Sticky checkout summary for the items currently chosen in the cart. */
export function CartSummaryCard({ summary }: { summary: CartSummary }) {
  const t = useTranslations("Cart");
  const format = useFormatter();
  const router = useRouter();
  const vnd = (n: number) =>
    format.number(n, { style: "currency", currency: "VND" });

  return (
    <Card className="lg:sticky lg:top-28">
      <CardHeader>
        <CardTitle className="text-lg font-bold">{t("summaryTitle")}</CardTitle>
        <CardDescription>{t("summaryDescription")}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 text-sm tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">{t("selectedBooks")}</span>
          <span className="font-medium">{summary.selectedQuantity}</span>
        </div>

        {summary.selectedSavings > 0 && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">{t("savings")}</span>
            <span className="font-medium text-teal">
              −{vnd(summary.selectedSavings)}
            </span>
          </div>
        )}

        <Separator />

        <div className="flex items-baseline justify-between gap-4">
          <span className="font-semibold">{t("total")}</span>
          <span className="text-xl font-extrabold">
            {vnd(summary.selectedSubtotal)}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={summary.selectedItemCount === 0}
          onClick={() => router.push("/checkout")}
        >
          {t("checkout", { count: summary.selectedItemCount })}
        </Button>
      </CardFooter>
    </Card>
  );
}
