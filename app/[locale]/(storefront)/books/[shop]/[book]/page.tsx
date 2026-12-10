import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getStorefrontBook } from "@/lib/api/book-server";

import { BookDescription } from "./components/book-description";
import { BookOverview } from "./components/book-overview";
import { BookShop } from "./components/book-shop";
import type { Locale } from "./lib/book-page-params";
import { plainText } from "./lib/plain-text";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/books/[shop]/[book]">): Promise<Metadata> {
  const { locale, shop, book: slug } = await params;
  const book = await getStorefrontBook(shop, slug);
  if (!book) notFound();

  const href = `/books/${shop}/${slug}`;
  const description = plainText(book.description).slice(0, 160);
  return {
    title: `${book.title} · ${book.shop.name}`,
    description: description || `${book.title}, ${book.author}`,
    // one canonical URL per language, and hreflang links between them
    alternates: {
      canonical: getPathname({ href, locale: locale as Locale }),
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, getPathname({ href, locale: l })]),
      ),
    },
    // shortcut: a presigned cover expires after an hour, so a crawler that caches the preview loses the image;
    // serve covers from a public URL (CDN) once the bucket has one.
    openGraph: { title: book.title, images: book.imageUrls.slice(0, 1) },
  };
}

// Not async: shop and book are unknown at build time, so awaiting params here would block the whole page.
// Each section awaits them inside its own Suspense (and sets the locale there), so the page shell still prerenders.
export default function BookPage({
  params,
}: PageProps<"/[locale]/books/[shop]/[book]">) {
  return (
    <>
      <BookOverview params={params} />
      <BookShop params={params} />
      <BookDescription params={params} />
    </>
  );
}
