"use client";

import * as React from "react";
import { StoreIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { StorefrontShop } from "@/lib/api/shop";

/** A store on a shelf: its logo in the same album mount as a book jacket, and its name on one line. */
export function ShopCard({ shop }: { shop: StorefrontShop }) {
  // Remembers which link failed (missing file, expired link), so a refetched link gets a fresh try.
  const [failed, setFailed] = React.useState<string | null>(null);
  const logo = shop.logoUrl !== failed ? shop.logoUrl : null;

  return (
    <Link
      href={`/shops/${shop.slug}`}
      className="group relative flex flex-col gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div className="rounded-[3px] bg-moon p-[7%] ring-1 ring-border">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-[3px] bg-muted text-muted-foreground transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- presigned S3 link, not worth next/image config
            <img
              src={logo}
              alt=""
              loading="lazy"
              onError={() => setFailed(logo)}
              className="size-full object-cover"
            />
          ) : (
            <StoreIcon aria-hidden="true" className="size-1/3" />
          )}
        </div>
      </div>
      {/* title: the full name on hover when it is cut off */}
      <h3
        title={shop.name}
        className="truncate text-sm leading-snug font-semibold group-hover:underline group-hover:underline-offset-4"
      >
        {shop.name}
      </h3>
    </Link>
  );
}
