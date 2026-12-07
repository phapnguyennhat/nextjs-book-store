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

/**
 * Numbered pages (1-based) with previous/next. The page lives in component state, so each link's click only
 * switches pages; its href exists so the link stays focusable and keyboard-usable.
 */
export function ConsolePagination({
  label,
  current,
  total,
  onPage,
}: {
  /** Names the list, e.g. "Shop pages". */
  label: string;
  current: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const t = useTranslations("Console.pagination");
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (p >= 1 && p <= total && p !== current) onPage(p);
  };
  const edge = (disabled: boolean) =>
    disabled
      ? { "aria-disabled": true, className: "pointer-events-none opacity-50" }
      : {};

  return (
    <Pagination aria-label={label} className="justify-end">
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
