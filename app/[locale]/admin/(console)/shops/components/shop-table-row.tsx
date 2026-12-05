"use client";

import { LockIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { ShopRow } from "@/lib/api/admin";

import { formatDate } from "../lib/date";
import type { ShopAction } from "../lib/shop-action";
import { STATUS_BADGE } from "../lib/status-badge";
import { ShopRowMenu } from "./shop-row-menu";

/** One shop: number, name (lock icon when locked), status, contact, book count, created date, actions. */
export function ShopTableRow({
  row,
  index,
  onDetail,
  onAction,
}: {
  row: ShopRow;
  index: number;
  onDetail: () => void;
  onAction: (action: ShopAction) => void;
}) {
  const t = useTranslations("AdminShops");
  const format = useFormatter();

  return (
    <TableRow>
      <TableCell className="text-center tabular-nums text-muted-foreground">
        {index}
      </TableCell>
      <TableCell className="font-medium">
        <span className="inline-flex items-center gap-1.5">
          {row.shopName}
          {row.locked && (
            <span
              title={t("locked")}
              className="inline-flex text-muted-foreground"
            >
              <LockIcon className="size-3.5" aria-hidden="true" />
              <span className="sr-only">{t("locked")}</span>
            </span>
          )}
        </span>
      </TableCell>
      <TableCell>
        <Badge variant={STATUS_BADGE[row.status]}>
          {t(`status.${row.status}`)}
        </Badge>
      </TableCell>
      <TableCell>{row.email}</TableCell>
      <TableCell className="tabular-nums">{row.phone}</TableCell>
      <TableCell className="text-center tabular-nums">
        {format.number(row.bookCount ?? 0)}
      </TableCell>
      <TableCell className="tabular-nums">
        {formatDate(row.createdAt)}
      </TableCell>
      <TableCell className="text-right">
        <ShopRowMenu row={row} onDetail={onDetail} onAction={onAction} />
      </TableCell>
    </TableRow>
  );
}
