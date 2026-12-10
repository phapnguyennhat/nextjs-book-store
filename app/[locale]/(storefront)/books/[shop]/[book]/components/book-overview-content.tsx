import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { getStorefrontBook } from "@/lib/api/book-server";
import { cn } from "@/lib/utils";

import { gutter } from "../../../../lib/gutter";
import type { BookPageParams, Locale } from "../lib/book-page-params";
import { BookBreadcrumb } from "./book-breadcrumb";
import { BookGallery } from "./book-gallery";
import { BookInfo } from "./book-info";
import { BookJsonLd } from "./book-json-ld";

export async function BookOverviewContent({
  params,
}: {
  params: BookPageParams;
}) {
  const { locale, shop, book: slug } = await params;
  setRequestLocale(locale as Locale);
  const book = await getStorefrontBook(shop, slug);
  if (!book) notFound();

  return (
    <section className={cn(gutter, "flex flex-col gap-6 py-8 lg:py-12")}>
      <BookBreadcrumb book={book} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <BookGallery urls={book.imageUrls} title={book.title} />
        <BookInfo book={book} />
      </div>
      <BookJsonLd book={book} />
    </section>
  );
}
