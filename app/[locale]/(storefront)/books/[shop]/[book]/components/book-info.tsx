import { BadgeCheckIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { BookDetail } from "@/lib/api/book";

import { BookBuyActions } from "./book-buy-actions";

/** Title, author, seller, price and the facts a buyer checks first. */
export function BookInfo({ book }: { book: BookDetail }) {
  const t = useTranslations("BookPage");
  const tl = useTranslations("SellerBooks.languages");
  const format = useFormatter();
  const vnd = (n: number) =>
    format.number(n, { style: "currency", currency: "VND" });
  // The API's price is the list price; the buyer pays the discounted one when set.
  const pays = book.discountedPrice ?? book.price;
  const listPrice = book.discountedPrice === null ? null : book.price;
  const off = listPrice ? Math.round((1 - pays / listPrice) * 100) : 0;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl">
          {book.title}
        </h1>
        <p className="text-lg text-muted-foreground">{t("by", { author: book.author })}</p>
        <Link
          href={`/shops/${book.shop.slug}`}
          className="flex w-fit items-center gap-1.5 text-sm font-medium text-teal underline-offset-4 hover:underline"
        >
          <BadgeCheckIcon aria-hidden="true" className="size-4 shrink-0" />
          {t("soldBy", { shop: book.shop.name })}
        </Link>
      </div>

      <div className="flex flex-col gap-1 border-y border-border py-5 tabular-nums">
        <p className="flex items-baseline gap-3">
          <span className="text-3xl font-bold">{vnd(pays)}</span>
          {listPrice !== null && (
            <span className="rounded-sm bg-accent px-1.5 text-sm font-semibold text-accent-foreground">
              {t("off", { percent: off })}
            </span>
          )}
        </p>
        {listPrice !== null && (
          <p className="text-sm text-muted-foreground">
            <span className="sr-only">{t("listPrice")} </span>
            <s>{vnd(listPrice)}</s>
          </p>
        )}
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">{t("availability")}</dt>
        <dd className={book.stock > 0 ? "font-medium" : "font-medium text-destructive"}>
          {book.stock > 0 ? t("inStock", { count: book.stock }) : t("outOfStock")}
        </dd>
        <dt className="text-muted-foreground">{t("language")}</dt>
        <dd>{tl(book.language)}</dd>
      </dl>

      <BookBuyActions bookId={book.id} stock={book.stock} />
    </div>
  );
}
