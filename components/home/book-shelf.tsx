import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { BookCard } from "@/components/home/book-card";
import { Link } from "@/i18n/navigation";
import type { Book } from "@/lib/mock/catalog";

export function BookShelf({
  id,
  title,
  books,
  href,
  note,
}: {
  id: string;
  title: string;
  books: Book[];
  href: string;
  note?: string;
}) {
  const t = useTranslations("Home");
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <h2
          id={id}
          className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]"
        >
          {title}
        </h2>
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 rounded-md py-1 text-sm font-semibold text-teal underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {t("seeAll")}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {/* Swipeable row on small screens, a full shelf of six from lg. */}
      <ul className="-mx-4 grid snap-x snap-mandatory scroll-px-4 sm:scroll-px-6 auto-cols-[44%] grid-flow-col gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:auto-cols-[29%] sm:px-6 lg:mx-0 lg:grid-flow-row lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {books.map((book) => (
          <li key={book.id} className="snap-start">
            <BookCard book={book} />
          </li>
        ))}
      </ul>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}
