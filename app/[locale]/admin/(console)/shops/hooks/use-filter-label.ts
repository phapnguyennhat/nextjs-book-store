"use client";

import { useTranslations } from "next-intl";

import type { ShopFilter } from "@/lib/api/admin";

/** Label for a status filter or summary card: a KYC status, or "Locked". */
export function useFilterLabel() {
  const t = useTranslations("AdminShops");
  return (filter: ShopFilter) =>
    filter === "LOCKED" ? t("locked") : t(`status.${filter}`);
}
