import { BookOpenIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** Empty state when a shop (or the selected category) has no visible books. */
export function ShopCatalogEmpty({
  filtered,
  onShowAll,
}: {
  filtered: boolean;
  onShowAll: () => void;
}) {
  const t = useTranslations("ShopPage");

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
        <BookOpenIcon
          aria-hidden="true"
          className="size-10 text-muted-foreground"
        />
        <h2 className="text-lg font-bold">
          {filtered ? t("emptyCategoryTitle") : t("emptyTitle")}
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          {filtered ? t("emptyCategoryBody") : t("emptyBody")}
        </p>
        {filtered && (
          <Button variant="outline" onClick={onShowAll} className="mt-2">
            {t("showAll")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
