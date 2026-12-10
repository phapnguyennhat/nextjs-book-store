"use client";

import { useTranslations } from "next-intl";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SHOP_BOOK_SORTS, type ShopBookSort } from "@/lib/api/book";

/** Sort dropdown for a shop's books (newest, price asc/desc, title A-Z). */
export function ShopSortSelect({
  value,
  onChange,
}: {
  value: ShopBookSort;
  onChange: (sort: ShopBookSort) => void;
}) {
  const t = useTranslations("ShopPage");
  const items = SHOP_BOOK_SORTS.map((key) => ({
    value: key,
    label: t(`sort.${key}`),
  }));

  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next as ShopBookSort);
      }}
    >
      <SelectTrigger className="w-full sm:w-52" aria-label={t("sortLabel")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
