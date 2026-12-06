import { setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";
import { adminMetadata } from "@/lib/admin-metadata";

import { CategoriesHeader } from "./components/categories-header";
import { CategoryList } from "./components/category-list";

export const generateMetadata = adminMetadata("categories");

export default async function AdminCategoriesPage({
  params,
}: PageProps<"/[locale]/admin/categories">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <CategoriesHeader />
      <CategoryList />
    </>
  );
}
