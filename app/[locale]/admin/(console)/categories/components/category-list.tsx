"use client";

import * as React from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CircleAlertIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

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
import type { Category } from "@/lib/api/category";
import { errorText } from "@/lib/api/error-text";

import {
  useCategories,
  useReorderCategories,
} from "../hooks/use-category-queries";
import { useReorderAnnouncements } from "../hooks/use-reorder-announcements";
import { CategoryDeleteDialog } from "./category-delete-dialog";
import { CategoryFormDialog } from "./category-form-dialog";
import { CategoryTableRow } from "./category-table-row";

const COLUMNS = 6;

/** "New category" button, the drag-to-reorder table of every category, and the edit/delete dialogs. */
export function CategoryList() {
  const t = useTranslations("AdminCategories");
  const te = useTranslations("Errors");
  const query = useCategories();
  const categories = query.data;
  const reorder = useReorderCategories();
  const loadError = query.error ? errorText(query.error, te) : null;
  const reorderError = reorder.error ? errorText(reorder.error, te) : null;
  const accessibility = useReorderAnnouncements(categories);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!categories || !over || active.id === over.id) return;
    const from = categories.findIndex((c) => c.id === active.id);
    const to = categories.findIndex((c) => c.id === over.id);
    reorder.mutate(arrayMove(categories, from, to).map((c) => c.id));
  }
  // `category: null` = creating a new one.
  const [editing, setEditing] = React.useState<{
    category: Category | null;
  } | null>(null);
  const [deleting, setDeleting] = React.useState<Category | null>(null);

  return (
    <section className="mt-6 flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={() => setEditing({ category: null })}>
          <PlusIcon data-icon="inline-start" />
          {t("add")}
        </Button>
      </div>

      {(loadError ?? reorderError) && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{loadError ?? reorderError}</AlertDescription>
        </Alert>
      )}

      <div
        aria-busy={query.isFetching}
        className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
      >
        <DndContext
          id="category-order" // stable ids for the screen-reader regions across server and client renders
          sensors={sensors}
          collisionDetection={closestCenter}
          accessibility={accessibility}
          onDragEnd={onDragEnd}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <span className="sr-only">{t("columns.order")}</span>
                </TableHead>
                <TableHead className="w-14 text-center">
                  {t("columns.index")}
                </TableHead>
                <TableHead className="w-20">{t("columns.image")}</TableHead>
                <TableHead>{t("columns.nameEn")}</TableHead>
                <TableHead>{t("columns.nameVi")}</TableHead>
                <TableHead className="w-28 text-right">
                  {t("columns.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!categories ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS} className="h-32 text-center">
                    {!loadError && <Spinner className="mx-auto size-5" />}
                  </TableCell>
                </TableRow>
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={COLUMNS}
                    className="h-32 text-center text-muted-foreground"
                  >
                    {t("empty")}
                  </TableCell>
                </TableRow>
              ) : (
                <SortableContext
                  items={categories}
                  strategy={verticalListSortingStrategy}
                >
                  {categories.map((category, i) => (
                    <CategoryTableRow
                      key={category.id}
                      category={category}
                      index={i + 1}
                      // one save at a time, so each sends the order the previous one left
                      reorderDisabled={reorder.isPending}
                      onEdit={() => setEditing({ category })}
                      onDelete={() => setDeleting(category)}
                    />
                  ))}
                </SortableContext>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      <CategoryFormDialog target={editing} onClose={() => setEditing(null)} />
      <CategoryDeleteDialog
        category={deleting}
        fallback={categories?.find((c) => c.fallback)}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
