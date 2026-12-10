"use client";

import type * as React from "react";
import { useTranslations } from "next-intl";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { pageItems } from "@/lib/pagination";

/** Offset pagination bar (1-based UI mapped to 0-based backend pages). */
export function ShopPagination({
  current,
  total,
  onPage,
}: {
  current: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const t = useTranslations("ShopPage");
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (p >= 1 && p <= total && p !== current) onPage(p);
  };
  const edge = (disabled: boolean) =>
    disabled
      ? { "aria-disabled": true, className: "pointer-events-none opacity-50" }
      : {};

  return (
    <Pagination aria-label={t("pagination")}>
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
