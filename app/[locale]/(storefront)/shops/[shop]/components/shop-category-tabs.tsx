"use client";

import { useLocale, useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PublicCategory } from "@/lib/api/category";

/** Category tabs: "All" plus only the categories this shop currently has books in. */
export function ShopCategoryTabs({
  categories,
  loading,
  value,
  onChange,
}: {
  categories: PublicCategory[] | undefined;
  loading: boolean;
  value: number | null;
  onChange: (categoryId: number | null) => void;
}) {
  const t = useTranslations("ShopPage");
  const locale = useLocale();

  if (loading && !categories) {
    return <Skeleton className="h-10 w-64" />;
  }

  return (
    <Tabs
      value={value === null ? "ALL" : String(value)}
      onValueChange={(next) =>
        onChange(next === "ALL" ? null : Number(next))
      }
      className="min-w-0 max-w-full"
    >
      <TabsList
        variant="line"
        aria-label={t("categoriesLabel")}
        className="h-10 max-w-full justify-start overflow-x-auto [scrollbar-width:thin]"
      >
        <TabsTrigger value="ALL" className="flex-none px-3">
          {t("allCategories")}
        </TabsTrigger>
        {categories?.map((category) => (
          <TabsTrigger
            key={category.id}
            value={String(category.id)}
            className="flex-none px-3"
          >
            {locale === "vi" ? category.nameVi : category.nameEn}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
