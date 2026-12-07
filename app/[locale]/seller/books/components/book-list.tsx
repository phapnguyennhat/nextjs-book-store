"use client";

import * as React from "react";
import { CircleAlertIcon, PlusIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { ConsolePagination } from "@/components/console/console-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Book } from "@/lib/api/book";
import { errorText } from "@/lib/api/error-text";

import {
  BOOK_PAGE_SIZE,
  useCategoryOptions,
  useMyBooks,
  useSetBookHidden,
} from "../hooks/use-book-queries";
import { BookDeleteDialog } from "./book-delete-dialog";
import { BookFormDialog } from "./book-form-dialog";
import { BookHideDialog } from "./book-hide-dialog";
import { BookTableRow } from "./book-table-row";

const COLUMNS = 8;

/** "Add book" button, the paged table of the seller's books, and the edit/delete dialogs. */
export function BookList() {
  const t = useTranslations("SellerBooks");
  const te = useTranslations("Errors");
  const vi = useLocale() === "vi";
  const [page, setPage] = React.useState(0);
  const query = useMyBooks(page);
  const categories = useCategoryOptions().data;
  const visibility = useSetBookHidden();
  const books = query.data?.content;
  const totalPages = query.data?.page.totalPages ?? 0;
  const loadError = query.error ? errorText(query.error, te) : null;
  // `book: null` = adding a new one.
  const [editing, setEditing] = React.useState<{ book: Book | null } | null>(
    null,
  );
  const [deleting, setDeleting] = React.useState<Book | null>(null);
  const [hiding, setHiding] = React.useState<Book | null>(null);

  // Deleting the last book of the last page leaves it empty: step back.
  if (query.data && page > 0 && page >= totalPages) setPage(totalPages - 1);

  const categoryName = (id: number) => {
    const c = categories?.find((x) => x.id === id);
    return c ? (vi ? c.nameVi : c.nameEn) : "";
  };

  // Hiding asks first (BookHideDialog); showing again is harmless, so it happens at once.
  function toggleHidden(book: Book) {
    if (!book.hidden) return setHiding(book);
    visibility.mutate(
      { id: book.id, hidden: false },
      {
        onSuccess: (saved) =>
          toast.success(t("toast.shown", { title: saved.title })),
        onError: (e) => toast.error(errorText(e, te)),
      },
    );
  }

  return (
    <section className="mt-6 flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditing({ book: null })}>
          <PlusIcon data-icon="inline-start" />
          {t("add")}
        </Button>
      </div>

      {loadError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}

      <div
        aria-busy={query.isFetching}
        className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 text-center">
                {t("columns.index")}
              </TableHead>
              <TableHead>{t("columns.name")}</TableHead>
              <TableHead className="text-right">{t("columns.price")}</TableHead>
              <TableHead className="text-center">{t("columns.stock")}</TableHead>
              <TableHead>{t("columns.category")}</TableHead>
              <TableHead>{t("columns.author")}</TableHead>
              <TableHead className="text-right">
                {t("columns.orders")}
              </TableHead>
              <TableHead className="w-24 text-right">
                {t("columns.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!books ? (
              <TableRow>
                <TableCell colSpan={COLUMNS} className="h-32 text-center">
                  {!loadError && <Spinner className="mx-auto size-5" />}
                </TableCell>
              </TableRow>
            ) : books.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS}
                  className="h-32 text-center text-muted-foreground"
                >
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              books.map((book, i) => (
                <BookTableRow
                  key={book.id}
                  book={book}
                  index={page * BOOK_PAGE_SIZE + i + 1}
                  category={categoryName(book.categoryId)}
                  onEdit={() => setEditing({ book })}
                  onToggleHidden={() => toggleHidden(book)}
                  onDelete={() => setDeleting(book)}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <ConsolePagination
          label={t("pagination")}
          current={page + 1}
          total={totalPages}
          onPage={(p) => setPage(p - 1)}
        />
      )}

      <BookFormDialog target={editing} onClose={() => setEditing(null)} />
      <BookDeleteDialog book={deleting} onClose={() => setDeleting(null)} />
      <BookHideDialog book={hiding} onClose={() => setHiding(null)} />
    </section>
  );
}
