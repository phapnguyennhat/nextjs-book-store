"use client";

import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { ConsolePagination } from "@/components/console/console-pagination";
import type { ShopRow } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

import { useShopFilters } from "../hooks/use-shop-filters";
import { useShopList } from "../hooks/use-shop-queries";
import { errorText } from "@/lib/api/error-text";
import type { ShopAction } from "../lib/shop-action";
import { PAGE_SIZE } from "../lib/shop-search-params";
import { ShopActionDialog } from "./shop-action-dialog";
import { ShopDetailDialog } from "./shop-detail-dialog";
import { ShopTableHeader } from "./shop-table-header";
import { ShopTableRow } from "./shop-table-row";
import { ShopToolbar } from "./shop-toolbar";

const COLUMNS = 8;

/** Toolbar, table, pagination and row dialogs. The only part of the page that reads the URL. */
export function ShopTableContent() {
  const t = useTranslations("AdminShops");
  const te = useTranslations("Errors");
  const filters = useShopFilters();
  const [pageNumber, setPageNumber] = React.useState(0);
  const [action, setAction] = React.useState<ShopAction | null>(null);
  const [detail, setDetail] = React.useState<ShopRow | null>(null);

  const listQuery = useShopList({
    filter: filters.status,
    q: filters.query,
    sort: filters.sort,
    page: pageNumber,
    size: PAGE_SIZE,
  });
  const page = listQuery.data;
  const loadError = listQuery.error ? errorText(listQuery.error, te) : null;

  // Any change to what is listed starts again from the first page.
  const firstPage = () => setPageNumber(0);

  return (
    <section className="mt-6 flex flex-col gap-4">
      <ShopToolbar
        search={filters.search}
        status={filters.status}
        onSearch={(q) => {
          void filters.setSearch(q);
          firstPage();
        }}
        onStatus={(status) => {
          void filters.setStatus(status);
          firstPage();
        }}
      />

      {loadError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}

      <div
        aria-busy={listQuery.isFetching}
        className={cn(
          "overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-opacity",
          // previous rows stay visible while the next sort/page/search loads
          listQuery.isPlaceholderData && "opacity-60",
        )}
      >
        <Table>
          <ShopTableHeader
            sort={filters.sort}
            onSort={(next) => {
              void filters.setSort(next);
              firstPage();
            }}
          />
          <TableBody>
            {!page ? (
              <TableRow>
                <TableCell colSpan={COLUMNS} className="h-32 text-center">
                  {!loadError && <Spinner className="mx-auto size-5" />}
                </TableCell>
              </TableRow>
            ) : page.content.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS}
                  className="h-32 text-center text-muted-foreground"
                >
                  {filters.query || filters.status ? t("noMatch") : t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              page.content.map((row, i) => (
                <ShopTableRow
                  key={row.shopId}
                  row={row}
                  index={page.page.number * page.page.size + i + 1}
                  onDetail={() => setDetail(row)}
                  onAction={setAction}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {page && page.page.totalPages > 1 && (
        <ConsolePagination
          label={t("pagination")}
          current={page.page.number + 1}
          total={page.page.totalPages}
          onPage={(p) => setPageNumber(p - 1)}
        />
      )}

      <ShopActionDialog
        action={action}
        onClose={() => setAction(null)}
        onDone={() => setAction(null)}
      />
      <ShopDetailDialog row={detail} onClose={() => setDetail(null)} />
    </section>
  );
}
