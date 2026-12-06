import { cn } from "@/lib/utils";

import type { Book } from "../lib/catalog";
import { BookCard } from "./book-card";
import { carouselItem, HomeCarousel } from "./home-carousel";

/** A carousel of books: just over two on phones, three on tablets, six from lg. */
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
  return (
    <HomeCarousel id={id} title={title} href={href} note={note}>
      {books.map((book) => (
        <li
          key={book.id}
          // six fill the row from lg: (100% - 5 gaps of 1.5rem) / 6
          className={cn(
            carouselItem,
            "basis-[44%] sm:basis-[29%] lg:basis-[calc((100%-7.5rem)/6)]",
          )}
        >
          <BookCard book={book} />
        </li>
      ))}
    </HomeCarousel>
  );
}
