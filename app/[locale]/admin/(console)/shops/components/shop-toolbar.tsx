"use client";

import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";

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
import { SHOP_FILTERS, type ShopFilter } from "@/lib/api/admin";

import { useFilterLabel } from "../hooks/use-filter-label";
import { SEARCH_MAX } from "../lib/shop-search-params";

/** Search box (name, email or phone) and status filter. */
export function ShopToolbar({
  search,
  status,
  onSearch,
  onStatus,
}: {
  search: string;
  status: ShopFilter | null;
  onSearch: (q: string) => void;
  onStatus: (status: ShopFilter | null) => void;
}) {
  const t = useTranslations("AdminShops");
  const filterLabel = useFilterLabel();
  const statusItems = [
    { value: "ALL", label: t("allStatuses") },
    ...SHOP_FILTERS.map((f) => ({ value: f, label: filterLabel(f) })),
  ];

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <InputGroup className="sm:max-w-sm">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={search}
          maxLength={SEARCH_MAX}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("search")}
        />
      </InputGroup>
      <Select
        items={statusItems}
        value={status ?? "ALL"}
        onValueChange={(value) =>
          onStatus(value === "ALL" ? null : (value as ShopFilter))
        }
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
  );
}
