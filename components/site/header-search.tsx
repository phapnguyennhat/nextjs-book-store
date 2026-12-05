"use client";

import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";

/**
 * Header search box. Hidden on the home page, whose hero has its own search, so a view has one search.
 * shortcut: plain GET to /search, wire to the catalog service when it exists.
 */
export function HeaderSearch() {
  const t = useTranslations("Header");
  const pathname = usePathname(); // without the locale prefix
  if (pathname === "/") return null;

  return (
    <form
      action="/search"
      role="search"
      className="hidden flex-1 md:block md:max-w-lg"
    >
      <label htmlFor="site-search" className="sr-only">
        {t("searchLabel")}
      </label>
      <div className="flex h-10 items-center gap-2 rounded-md border border-night-line bg-night-raised px-3 focus-within:border-gold focus-within:ring-3 focus-within:ring-gold/30">
        <SearchIcon aria-hidden="true" className="size-4 text-night-ink" />
        <input
          id="site-search"
          name="q"
          type="search"
          placeholder={t("searchPlaceholder")}
          className="h-full flex-1 bg-transparent text-sm text-moon caret-gold outline-none placeholder:text-night-ink"
        />
      </div>
    </form>
  );
}
