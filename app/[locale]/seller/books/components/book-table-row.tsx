"use client";

import { useLocale, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Book } from "@/lib/api/book";

import { BookRowMenu } from "./book-row-menu";
import { ImageWithFallback } from "./image-with-fallback";

/** One book: number, cover + title (hidden badge), price (sale price over the struck-out original), stock, category, author, orders, ⋮ menu. */
export function BookTableRow({
  book,
  index,
  category,
  onEdit,
  onToggleHidden,
  onDelete,
}: {
  book: Book;
  index: number;
  category: string;
  onEdit: () => void;
  onToggleHidden: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("SellerBooks");
  // vi "120.000 ₫", en "₫120,000"
  const money = new Intl.NumberFormat(useLocale(), {
    style: "currency",
    currency: "VND",
  });

  return (
    <TableRow>
      <TableCell className="text-center tabular-nums text-muted-foreground">
        {index}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-muted">
            <ImageWithFallback
              src={book.imageUrls[0]}
              alt=""
              className="size-full"
            />
          </div>
          <span className="min-w-0">
            <span className="line-clamp-2 font-medium whitespace-normal">
              {book.title}
            </span>
            {book.hidden && (
              <Badge variant="secondary" className="mt-1">
                {t("hidden")}
              </Badge>
            )}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {book.discountedPrice === null ? (
          money.format(book.price)
        ) : (
          <span className="flex flex-col items-end">
            <span className="font-medium text-destructive">
              {money.format(book.discountedPrice)}
            </span>
            <s className="text-xs text-muted-foreground">
              {money.format(book.price)}
            </s>
          </span>
        )}
      </TableCell>
      <TableCell className="text-center tabular-nums">{book.stock}</TableCell>
      <TableCell>{category}</TableCell>
      <TableCell className="whitespace-normal">{book.author}</TableCell>
      <TableCell className="text-right tabular-nums">
        {book.orderCount}
      </TableCell>
      <TableCell className="text-right">
        <BookRowMenu
          book={book}
          onEdit={onEdit}
          onToggleHidden={onToggleHidden}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
