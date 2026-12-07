import { setRequestLocale } from "next-intl/server";

import { consoleMetadata } from "@/lib/console-metadata";
import type { routing } from "@/i18n/routing";

import { BookList } from "./components/book-list";
import { BooksHeader } from "./components/books-header";

export const generateMetadata = consoleMetadata("books");

export default async function SellerBooksPage({
  params,
}: PageProps<"/[locale]/seller/books">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <>
      <BooksHeader />
      <BookList />
    </>
  );
}
