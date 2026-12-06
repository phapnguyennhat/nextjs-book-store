"use client";

import { CircleAlertIcon, LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { SHOP_FILTERS } from "@/lib/api/admin";

import { useFilterLabel } from "../hooks/use-filter-label";
import { useShopCounts } from "../hooks/use-shop-queries";
import { errorText } from "@/lib/api/error-text";
import { CountCard } from "./count-card";

/** Read-only totals per status plus locked shops. Its own cache entry, so table changes never refetch it. */
export function ShopSummaryCards() {
  const te = useTranslations("Errors");
  const filterLabel = useFilterLabel();
  const { data: counts, error } = useShopCounts();

  return (
    <section className="mt-6 flex flex-col gap-4">
      {error && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{errorText(error, te)}</AlertDescription>
        </Alert>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SHOP_FILTERS.map((status) => (
          <CountCard
            key={status}
            label={filterLabel(status)}
            icon={status === "LOCKED" ? LockIcon : undefined}
            // ?? 0: a backend without the LOCKED total yet
            count={counts ? (counts[status] ?? 0) : null}
          />
        ))}
      </div>
    </section>
  );
}
