import { setRequestLocale } from "next-intl/server";

import { AdminPlaceholder } from "@/components/admin/admin-placeholder";
import { adminMetadata } from "@/lib/admin-metadata";
import type { routing } from "@/i18n/routing";

export const generateMetadata = adminMetadata("books");

export default async function AdminBooksPage({
  params,
}: PageProps<"/[locale]/admin/books">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <AdminPlaceholder section="books" />;
}
