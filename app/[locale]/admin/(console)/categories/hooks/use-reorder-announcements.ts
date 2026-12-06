"use client";

import type { Announcements, ScreenReaderInstructions } from "@dnd-kit/core";
import { useLocale, useTranslations } from "next-intl";

import type { Category } from "@/lib/api/category";

/** Translated screen-reader messages for dragging rows (dnd-kit's built-ins are English only). */
export function useReorderAnnouncements(categories: Category[] | undefined): {
  announcements: Announcements;
  screenReaderInstructions: ScreenReaderInstructions;
} {
  const t = useTranslations("AdminCategories.reorder");
  const vi = useLocale() === "vi";
  const name = (id: unknown) => {
    const c = categories?.find((x) => x.id === id);
    return c ? (vi ? c.nameVi : c.nameEn) : "";
  };
  const position = (id: unknown) =>
    (categories?.findIndex((x) => x.id === id) ?? -1) + 1;

  return {
    screenReaderInstructions: { draggable: t("instructions") },
    announcements: {
      onDragStart: ({ active }) => t("picked", { name: name(active.id) }),
      onDragOver: ({ active, over }) =>
        over
          ? t("moved", { name: name(active.id), position: position(over.id) })
          : undefined,
      onDragEnd: ({ active, over }) =>
        over
          ? t("dropped", {
              name: name(active.id),
              position: position(over.id),
            })
          : t("cancelled", { name: name(active.id) }),
      onDragCancel: ({ active }) => t("cancelled", { name: name(active.id) }),
    },
  };
}
