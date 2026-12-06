"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVerticalIcon,
  ImageIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Category } from "@/lib/api/category";
import { cn } from "@/lib/utils";

/** One category: drag handle, number, thumbnail, both names (fallback badge), edit and delete buttons. */
export function CategoryTableRow({
  category,
  index,
  reorderDisabled,
  onEdit,
  onDelete,
}: {
  category: Category;
  index: number;
  reorderDisabled: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("AdminCategories");
  const name = useLocale() === "vi" ? category.nameVi : category.nameEn;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id, disabled: reorderDisabled });

  return (
    <TableRow
      ref={setNodeRef}
      // rows only move up and down
      style={{
        transform: CSS.Translate.toString(transform && { ...transform, x: 0 }),
        transition,
      }}
      className={cn(isDragging && "relative z-10 bg-card shadow-md")}
    >
      <TableCell>
        <Button
          ref={setActivatorNodeRef}
          variant="ghost"
          size="icon-sm"
          aria-label={t("reorder.handle", { name })}
          disabled={reorderDisabled}
          // touch-none: the browser must not scroll while a finger drags the row
          className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon />
        </Button>
      </TableCell>
      <TableCell className="text-center tabular-nums text-muted-foreground">
        {index}
      </TableCell>
      <TableCell>
        <div className="flex size-10 items-center justify-center overflow-hidden rounded-md bg-muted">
          {category.imageUrl ? (
            // Plain <img>: presigned S3 links aren't worth configuring next/image remotePatterns for.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={category.imageUrl}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          )}
        </div>
      </TableCell>
      <TableCell className="font-medium">
        <span className="inline-flex items-center gap-2">
          {category.nameEn}
          {category.fallback && (
            <Badge variant="secondary" title={t("fallbackHint")}>
              {t("fallback")}
            </Badge>
          )}
        </span>
      </TableCell>
      <TableCell>{category.nameVi}</TableCell>
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("editFor", { name })}
          title={t("edit")}
          onClick={onEdit}
        >
          <PencilIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("deleteFor", { name })}
          title={category.fallback ? t("fallbackHint") : t("delete")}
          disabled={category.fallback}
          onClick={onDelete}
          className="text-destructive hover:text-destructive"
        >
          <Trash2Icon />
        </Button>
      </TableCell>
    </TableRow>
  );
}
