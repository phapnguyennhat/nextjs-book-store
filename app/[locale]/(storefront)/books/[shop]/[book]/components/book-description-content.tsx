import { getTranslations, setRequestLocale } from "next-intl/server";

import { getStorefrontBook } from "@/lib/api/book-server";
import { cn } from "@/lib/utils";

import { gutter } from "../../../../lib/gutter";
import type { BookPageParams, Locale } from "../lib/book-page-params";
import { plainText } from "../lib/plain-text";

export async function BookDescriptionContent({
  params,
}: {
  params: BookPageParams;
}) {
  const { locale, shop, book: slug } = await params;
  setRequestLocale(locale as Locale);
  // Same cached call as the overview: one backend request per page. A missing book is the overview's notFound().
  const book = await getStorefrontBook(shop, slug);
  if (!book || !plainText(book.description)) return null;
  const t = await getTranslations("BookPage");

  return (
    <section
      aria-labelledby="about-book"
      className="border-t border-border bg-muted"
    >
      <div className={cn(gutter, "py-12 lg:py-16")}>
        <h2 id="about-book" className="mb-6 text-2xl font-bold tracking-tight">
          {t("about")}
        </h2>
        <div
          className="max-w-prose text-base leading-relaxed [&_a]:text-teal [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6"
          // sanitized by the backend (jsoup safelist) on save: the trust boundary is there, not here
          dangerouslySetInnerHTML={{ __html: book.description }}
        />
      </div>
    </section>
  );
}
