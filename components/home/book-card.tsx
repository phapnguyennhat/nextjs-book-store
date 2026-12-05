import { BadgeCheckIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { BookCover } from "@/components/home/book-cover";
import { Link } from "@/i18n/navigation";
import { type Book, storeName } from "@/lib/mock/catalog";

/** A book on a shelf: mounted jacket, title, author, store and price. */
export function BookCard({ book }: { book: Book }) {
  const t = useTranslations("Home");
  const format = useFormatter();
  const vnd = (n: number) =>
    format.number(n, { style: "currency", currency: "VND" });
  const off = book.listPrice
    ? Math.round((1 - book.price / book.listPrice) * 100)
    : 0;

  return (
    <Link
      href={`/books/${book.id}`}
      className="group relative flex flex-col gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      {/* Album mount: moon card, the jacket held by two photo corners. */}
      <div className="relative rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
        <BookCover book={book} />
        <span className="absolute top-[4%] left-[4%] z-10 size-[16%] bg-night/80 [clip-path:polygon(0_0,100%_0,0_100%)]" />
        <span className="absolute right-[4%] bottom-[4%] z-10 size-[16%] bg-night/80 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">
          {book.title}
        </h3>
        <p className="truncate text-xs text-muted-foreground">{book.author}</p>
        <p className="flex items-center gap-1 text-xs font-medium text-teal">
          <BadgeCheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="truncate">{storeName(book.store)}</span>
        </p>
        <p className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span className="text-base font-bold">{vnd(book.price)}</span>
          {book.listPrice && (
            <span className="rounded-sm bg-accent px-1 text-xs font-semibold text-accent-foreground">
              {t("off", { percent: off })}
            </span>
          )}
        </p>
        {book.listPrice && (
          <p className="text-xs text-muted-foreground tabular-nums">
            <span className="sr-only">{t("listPrice")} </span>
            <s>{vnd(book.listPrice)}</s>
          </p>
        )}
      </div>
    </Link>
  );
}
