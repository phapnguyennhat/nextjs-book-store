"use client";

import * as React from "react";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  BanIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  LockIcon,
  LockOpenIcon,
  SearchIcon,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import {
  errorText,
  ShopActionDialog,
  type ShopAction,
} from "@/components/admin/shop-action-dialog";
import {
  ShopDetailDialog,
  STATUS_BADGE,
} from "@/components/admin/shop-detail-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listShops,
  SHOP_FILTERS,
  shopCounts,
  type Page,
  type ShopFilter,
  type ShopRow,
  type ShopSort,
  type ShopSortKey,
} from "@/lib/api/admin";
import { useCountUp } from "@/hooks/use-count-up";
import { formatDate } from "@/lib/date";
import { pageItems } from "@/lib/pagination";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const SEARCH_MAX = 100; // backend: @Size(max = 100)
const SEARCH_DELAY_MS = 300;

/** Admin shop review: read-only totals, then a searchable, filterable list with per-row actions. */
export function AdminShops() {
  const t = useTranslations("AdminShops");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const format = useFormatter();

  const [filter, setFilter] = React.useState<ShopFilter | null>(null);
  const [search, setSearch] = React.useState(""); // what is typed
  const [query, setQuery] = React.useState(""); // what was searched, once typing pauses
  const [sort, setSort] = React.useState<ShopSort | null>(null);
  const [pageNumber, setPageNumber] = React.useState(0);
  const [counts, setCounts] = React.useState<Record<ShopFilter, number> | null>(
    null,
  );
  const [page, setPage] = React.useState<Page<ShopRow> | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  // Bumped after every successful action so counts and the current page reload.
  const [version, setVersion] = React.useState(0);
  const [action, setAction] = React.useState<ShopAction | null>(null);
  const [detail, setDetail] = React.useState<ShopRow | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      listShops(filter, query, sort, pageNumber, PAGE_SIZE, locale),
      shopCounts(locale),
    ]).then(
      ([p, c]) => {
        if (cancelled) return;
        setPage(p);
        setCounts(c);
        setLoadError(null);
      },
      (error) => {
        if (!cancelled) setLoadError(errorText(error, te));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [filter, query, sort, pageNumber, version, locale, te]);

  const filterLabel = (f: ShopFilter) =>
    f === "LOCKED" ? t("locked") : t(`status.${f}`);

  // Search once typing pauses, not on every keystroke.
  React.useEffect(() => {
    const next = search.trim();
    if (next === query) return;
    const id = setTimeout(() => {
      setQuery(next);
      setPageNumber(0);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(id);
  }, [search, query]);

  const statusItems = [
    { value: "ALL", label: t("allStatuses") },
    ...SHOP_FILTERS.map((f) => ({ value: f, label: filterLabel(f) })),
  ];

  // Each click moves one step: ascending → descending → back to the default order.
  function toggleSort(key: ShopSortKey) {
    setSort((current) =>
      current?.key !== key
        ? { key, dir: "asc" }
        : current.dir === "asc"
          ? { key, dir: "desc" }
          : null,
    );
    setPageNumber(0);
  }

  const sortHead = (key: ShopSortKey, className?: string) => (
    <SortableHead
      className={className}
      label={t(`columns.${key}`)}
      dir={sort?.key === key ? sort.dir : null}
      onSort={() => toggleSort(key)}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
      </div>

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

      {loadError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <InputGroup className="sm:max-w-sm">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            maxLength={SEARCH_MAX}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("search")}
          />
        </InputGroup>
        <Select
          items={statusItems}
          value={filter ?? "ALL"}
          onValueChange={(value) => {
            setFilter(value === "ALL" ? null : (value as ShopFilter));
            setPageNumber(0);
          }}
        >
          <SelectTrigger
            className="w-full sm:w-48"
            aria-label={t("statusFilter")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {statusItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 text-center">
                {t("columns.index")}
              </TableHead>
              {sortHead("name")}
              {sortHead("status")}
              {sortHead("email")}
              <TableHead>{t("columns.phone")}</TableHead>
              {sortHead("books", "text-center")}
              {sortHead("createdAt")}
              <TableHead className="w-24 text-right">
                {t("columns.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!page ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  {!loadError && <Spinner className="mx-auto size-5" />}
                </TableCell>
              </TableRow>
            ) : page.content.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-32 text-center text-muted-foreground"
                >
                  {query || filter ? t("noMatch") : t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              page.content.map((row, i) => (
                <TableRow key={row.shopId}>
                  <TableCell className="text-center tabular-nums text-muted-foreground">
                    {page.page.number * page.page.size + i + 1}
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
                    <RowMenu
                      row={row}
                      onDetail={() => setDetail(row)}
                      onAction={setAction}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {page && page.page.totalPages > 1 && (
        <ShopPagination
          current={page.page.number + 1}
          total={page.page.totalPages}
          onPage={(p) => setPageNumber(p - 1)}
        />
      )}

      <ShopActionDialog
        action={action}
        onClose={() => setAction(null)}
        onDone={() => {
          setAction(null);
          setVersion((v) => v + 1);
        }}
      />
      <ShopDetailDialog row={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

/** Read-only total whose number counts up to each new value. */
function CountCard({
  label,
  icon: Icon,
  count,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  count: number | null;
}) {
  const shown = useCountUp(count);
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          {Icon && <Icon className="size-3.5" aria-hidden />}
          {label}
        </CardDescription>
        <CardTitle className="text-3xl font-extrabold tabular-nums">
          {count === null ? "–" : shown}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

/**
 * Numbered pages (1-based) with previous/next. The page lives in component state, so each link's click only
 * switches pages; its href exists so the link stays focusable and keyboard-usable.
 */
function ShopPagination({
  current,
  total,
  onPage,
}: {
  current: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const t = useTranslations("AdminShops");
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (p >= 1 && p <= total && p !== current) onPage(p);
  };
  const edge = (disabled: boolean) =>
    disabled
      ? { "aria-disabled": true, className: "pointer-events-none opacity-50" }
      : {};

  return (
    <Pagination aria-label={t("pagination")} className="justify-end">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text={t("previous")}
            aria-label={t("previous")}
            onClick={go(current - 1)}
            {...edge(current === 1)}
          />
        </PaginationItem>
        {pageItems(current, total).map((item, i) => (
          <PaginationItem key={item === "…" ? `gap-${i}` : item}>
            {item === "…" ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href="#"
                isActive={item === current}
                aria-label={t("goToPage", { page: item })}
                onClick={go(item)}
              >
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href="#"
            text={t("next")}
            aria-label={t("next")}
            onClick={go(current + 1)}
            {...edge(current === total)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

/** Column header that sorts on click; aria-sort tells screen readers the current order. */
function SortableHead({
  label,
  dir,
  onSort,
  className,
}: {
  className?: string;
  label: string;
  dir: "asc" | "desc" | null;
  onSort: () => void;
}) {
  const Icon =
    dir === "asc"
      ? ArrowUpIcon
      : dir === "desc"
        ? ArrowDownIcon
        : ArrowUpDownIcon;
  return (
    <TableHead
      className={className}
      aria-sort={
        dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"
      }
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
          dir && "text-foreground",
        )}
      >
        {label}
        <Icon
          className={cn("size-3.5", !dir && "text-muted-foreground/60")}
          aria-hidden="true"
        />
      </button>
    </TableHead>
  );
}

function RowMenu({
  row,
  onDetail,
  onAction,
}: {
  row: ShopRow;
  onDetail: () => void;
  onAction: (action: ShopAction) => void;
}) {
  const t = useTranslations("AdminShops");
  const pending = row.status === "PENDING"; // the backend only reviews pending KYCs

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label={t("actionsFor", { name: row.shopName })}
      >
        <EllipsisVerticalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onDetail}>
            <EyeIcon />
            {t("actions.detail")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={!pending}
            onClick={() => onAction({ type: "approve", row })}
          >
            <CircleCheckIcon />
            {t("actions.approve")}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!pending}
            variant="destructive"
            onClick={() => onAction({ type: "reject", row })}
          >
            <BanIcon />
            {t("actions.reject")}
          </DropdownMenuItem>
          {row.locked ? (
            <DropdownMenuItem onClick={() => onAction({ type: "unlock", row })}>
              <LockOpenIcon />
              {t("actions.unlock")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onAction({ type: "lock", row })}
            >
              <LockIcon />
              {t("actions.lock")}
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
