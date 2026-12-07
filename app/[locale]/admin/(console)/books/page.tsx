import { setRequestLocale } from "next-intl/server";

import { ConsolePlaceholder } from "@/components/console/console-placeholder";
import { consoleMetadata } from "@/lib/console-metadata";
import type { routing } from "@/i18n/routing";

export const generateMetadata = consoleMetadata("books");

export default async function AdminBooksPage({
  params,
}: PageProps<"/[locale]/admin/books">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <ConsolePlaceholder section="books" />;
}
