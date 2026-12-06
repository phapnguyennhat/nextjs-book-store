import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

/** Shared item class: fixed share of the row, snapping to its start edge. */
export const carouselItem = "shrink-0 snap-start";

/**
 * A home-page row: title and "See all" above a native scroll-snap carousel (touch, trackpad, shift+wheel,
 * scrollbar and keyboard focus all scroll it). Children are `<li className={cn(carouselItem, width)}>`.
 */
export function HomeCarousel({
  id,
  title,
  href,
  note,
  children,
}: {
  id: string;
  title: string;
  href: string;
  note?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("Home");
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <h2
          id={id}
          className="text-2xl font-extrabold tracking-tight sm:text-[1.75rem]"
        >
          {title}
        </h2>
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 rounded-md py-1 text-sm font-semibold text-teal underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {t("seeAll")}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {/* Bleeds to the screen edge below lg; py-2 leaves room for the cards' hover lift. */}
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 py-2 [scrollbar-width:thin] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:gap-6 lg:px-0">
        {children}
      </ul>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </section>
  );
}
