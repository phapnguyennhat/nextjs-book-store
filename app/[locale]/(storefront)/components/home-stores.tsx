import { getTranslations } from "next-intl/server";

import { StoreStamp } from "@/components/auth/stamp-sheet";
import { Link } from "@/i18n/navigation";
import { stores } from "@/lib/mock/catalog";
import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";

/** The stores themselves, each wearing its postmark. */
export async function HomeStores() {
  const t = await getTranslations("Home");
  const banner = await getTranslations("Banner");

  return (
    <section
      aria-labelledby="stores"
      className="overflow-clip border-y border-night-line bg-night text-moon"
    >
      <div
        className={cn(
          gutter,
          "grid gap-10 py-12 lg:grid-cols-[4fr_8fr] lg:gap-16 lg:py-16",
        )}
      >
        <div className="flex flex-col gap-4">
          <h2
            id="stores"
            className="text-3xl font-extrabold tracking-tight text-balance"
          >
            {t("storesTitle")}
          </h2>
          <p className="max-w-sm leading-relaxed text-night-ink">
            {t("storesLead")}
          </p>
          <Link
            href="/stores"
            className="w-fit rounded-md py-1 text-sm font-semibold text-crescent underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-3 focus-visible:ring-gold/60 focus-visible:outline-none"
          >
            {t("allStores")}
          </Link>
        </div>
        <figure className="flex flex-col gap-4">
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-5">
            {stores.map((store, i) => (
              <li key={store.code}>
                <Link
                  href={`/stores/${store.code}`}
                  className="block rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-gold/60"
                >
                  <StoreStamp
                    {...store}
                    genre={t(`category.${store.genre}`)}
                    postmark={banner("postmark")}
                    verifiedLabel={banner("verifiedOn", {
                      date: store.verifiedOn,
                    })}
                    delayMs={300 + i * 220}
                  />
                </Link>
              </li>
            ))}
          </ul>
          <figcaption className="text-xs text-night-ink">
            {banner("caption")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
