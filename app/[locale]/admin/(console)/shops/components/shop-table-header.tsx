"use client";

import { useTranslations } from "next-intl";

import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ShopSort, ShopSortKey } from "@/lib/api/admin";

import { nextSort } from "../lib/next-sort";
import { SortableHead } from "./sortable-head";

/** Column headers; name, status, email, books and created-at sort on click. */
export function ShopTableHeader({
  sort,
  onSort,
}: {
  sort: ShopSort | null;
  onSort: (next: ShopSort | null) => void;
}) {
  const t = useTranslations("AdminShops");
  const sortable = (key: ShopSortKey, className?: string) => (
    <SortableHead
      className={className}
      label={t(`columns.${key}`)}
      dir={sort?.key === key ? sort.dir : null}
      onSort={() => onSort(nextSort(sort, key))}
    />
  );

  return (
    <TableHeader>
      <TableRow>
        <TableHead className="w-14 text-center">{t("columns.index")}</TableHead>
        {sortable("name")}
        {sortable("status")}
        {sortable("email")}
        <TableHead>{t("columns.phone")}</TableHead>
        {sortable("books", "text-center")}
        {sortable("createdAt")}
        <TableHead className="w-24 text-right">
          {t("columns.actions")}
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}
