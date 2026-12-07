"use client";

import {
  EllipsisVerticalIcon,
  EyeIcon,
  EyeOffIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Book } from "@/lib/api/book";

/** ⋮ menu: edit, hide/show, delete. */
export function BookRowMenu({
  book,
  onEdit,
  onToggleHidden,
  onDelete,
}: {
  book: Book;
  onEdit: () => void;
  onToggleHidden: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("SellerBooks");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" />}
        aria-label={t("actionsFor", { title: book.title })}
      >
        <EllipsisVerticalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onEdit}>
            <PencilIcon />
            {t("actions.edit")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onToggleHidden}>
            {book.hidden ? <EyeIcon /> : <EyeOffIcon />}
            {t(book.hidden ? "actions.show" : "actions.hide")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2Icon />
            {t("actions.delete")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
