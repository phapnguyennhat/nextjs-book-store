import { PackageIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

// shortcut: there is no orders API yet, so this is always the empty state; list orders here once checkout exists.
export function OrdersEmpty() {
  const t = useTranslations("Profile.orders");
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <PackageIcon
          className="size-10 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-base font-semibold">{t("emptyTitle")}</p>
        <p className="max-w-sm text-muted-foreground">{t("emptyBody")}</p>
        <Link href="/" className={buttonVariants({ className: "mt-2" })}>
          {t("browse")}
        </Link>
      </CardContent>
    </Card>
  );
}
