import Image from "next/image";
import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";

/** Hero: the promise, a search, and the banner: many bookshops, one parcel. */
export async function HomeHero() {
  const t = await getTranslations("Home");
  const banner = await getTranslations("Banner");

  return (
    <section className="relative overflow-clip bg-night bg-[radial-gradient(circle_at_18%_0%,var(--dusk)_0,var(--night)_40%,var(--night-deep)_75%)] text-moon">
      <div
        className={cn(
          gutter,
          "relative grid gap-10 py-10 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16 lg:py-16",
        )}
      >
        <div className="flex min-w-0 flex-col gap-6">
          <h1 className="max-w-xl text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
            {banner.rich("headline", {
              em: (chunks) => <span className="text-gold">{chunks}</span>,
            })}
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-night-ink">
            {t("lead")}
          </p>
          {/* shortcut: plain GET to /search, same as the header search */}
          <form action="/search" role="search" className="max-w-lg">
            <label htmlFor="hero-search" className="sr-only">
              {t("searchLabel")}
            </label>
            <div className="flex h-12 items-center gap-2 rounded-lg border border-night-line bg-night-raised pr-1 pl-3 focus-within:border-gold focus-within:ring-3 focus-within:ring-gold/30">
              <SearchIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-night-ink"
              />
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder={t("searchPlaceholder")}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-moon caret-gold outline-none placeholder:text-night-ink"
              />
              <button
                type="submit"
                className={cn(
                  buttonVariants(),
                  "focus-visible:border-gold focus-visible:ring-gold/60",
                )}
              >
                {t("search")}
              </button>
            </div>
          </form>
        </div>
        {/* The banner as one big stamp, like the genre and store stamps elsewhere. */}
        <div className="stamp-perforated min-w-0 bg-moon p-2.5 sm:p-3 lg:rotate-1">
          <Image
            src="/images/home-banner.svg"
            alt={t("bannerAlt")}
            width={1200}
            height={900}
            preload // above the fold on every screen size
            className="h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
