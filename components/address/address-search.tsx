"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPinIcon, SearchIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { searchPlaces, type GeoSuggestion } from "@/lib/api/address";

import type { MapPoint } from "./address-map";

/** Search-as-you-type over VietMap; calls onSelect with the suggestion the user clicks. */
export function AddressSearch({
  focus,
  disabled,
  onSelect,
}: {
  /** Ranks nearby results first. */
  focus: MapPoint | null;
  disabled?: boolean;
  onSelect: (suggestion: GeoSuggestion) => void;
}) {
  const t = useTranslations("Address.search");
  const locale = useLocale();
  const [text, setText] = React.useState("");
  const query = useDebouncedValue(text.trim(), 300);
  const enabled = query.length >= 2;

  const results = useQuery({
    queryKey: ["geo", "autocomplete", query, locale],
    queryFn: () => searchPlaces(query, focus, locale),
    enabled,
    staleTime: 5 * 60_000,
  });

  const items = enabled ? results.data : undefined;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          autoComplete="off"
          className="pr-9 pl-9"
        />
        {results.isFetching && enabled && (
          <Spinner className="absolute top-1/2 right-3 size-4 -translate-y-1/2" />
        )}
      </div>

      {results.isError && (
        <p role="alert" className="text-sm text-destructive">
          {t("error")}
        </p>
      )}
      {items && items.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      )}
      {items && items.length > 0 && (
        <ul className="max-h-52 divide-y overflow-y-auto rounded-lg border">
          {items.map((s) => (
            <li key={s.refId}>
              <button
                type="button"
                onClick={() => {
                  setText("");
                  onSelect(s);
                }}
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              >
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{s.name || s.display}</span>
                  {s.address && (
                    <span className="truncate text-xs text-muted-foreground">{s.address}</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
