"use client";

import { Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useRemoveSelectedCartItems,
  useUpdateCartSelection,
} from "@/hooks/use-cart";
import { errorText } from "@/lib/api/error-text";

/** Top bar to select/deselect all available books or remove selected ones. */
export function CartToolbar({
  allSelected,
  selectableCount,
  selectedCount,
  totalCount,
}: {
  allSelected: boolean;
  selectableCount: number;
  selectedCount: number;
  totalCount: number;
}) {
  const t = useTranslations("Cart");
  const te = useTranslations("Errors");
  const select = useUpdateCartSelection();
  const removeSelected = useRemoveSelectedCartItems();

  async function toggleAll(checked: boolean) {
    try {
      await select.mutateAsync({ selected: checked, shopId: null });
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  async function clearSelected() {
    try {
      await removeSelected.mutateAsync();
      toast.success(t("removedSelected"));
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  return (
    <Card size="sm">
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium select-none">
          <Checkbox
            checked={allSelected}
            disabled={selectableCount === 0 || select.isPending}
            onCheckedChange={(checked) => void toggleAll(checked)}
          />
          <span className="tabular-nums">
            {t("selectAll", { count: totalCount })}
          </span>
        </label>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("removeSelected")}
          title={t("removeSelected")}
          disabled={selectedCount === 0 || removeSelected.isPending}
          onClick={() => void clearSelected()}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2Icon aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}
