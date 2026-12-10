import { ShoppingBagIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

/** Centered empty-cart state with a link back to the storefront. */
export function CartEmpty() {
  const t = useTranslations("Cart");

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
        <ShoppingBagIcon
          className="size-10 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-base font-semibold">{t("emptyTitle")}</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          {t("emptyBody")}
        </p>
        <Link href="/" className={buttonVariants({ className: "mt-2" })}>
          {t("browse")}
        </Link>
      </CardContent>
    </Card>
  );
}
