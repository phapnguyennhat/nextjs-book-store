import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";
import { ShopShelf } from "./shop-shelf";

/** Best-selling stores as a shelf; the band goes too when the shelf renders nothing. */
export async function HomeStores() {
  const t = await getTranslations("Home");

  return (
    <div className="not-has-[section]:hidden">
      <div className={cn(gutter, "py-12 lg:py-16")}>
        <ShopShelf id="stores" title={t("storesTitle")} href="/stores" />
      </div>
    </div>
  );
}
