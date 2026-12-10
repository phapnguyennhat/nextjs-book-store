import { BookCard } from "@/components/storefront/book-card";
import type { StorefrontBook } from "@/lib/api/book";
import { cn } from "@/lib/utils";

/** Responsive grid of a shop's books. */
export function ShopBookGrid({
  books,
  dimmed,
}: {
  books: StorefrontBook[];
  dimmed: boolean;
}) {
  return (
    <ul
      aria-busy={dimmed}
      className={cn(
        "grid grid-cols-2 gap-4 transition-opacity sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-6",
        dimmed && "opacity-60",
      )}
    >
      {books.map((book) => (
        <li key={book.id} className="min-w-0">
          <BookCard book={book} hideShop />
        </li>
      ))}
    </ul>
  );
}
