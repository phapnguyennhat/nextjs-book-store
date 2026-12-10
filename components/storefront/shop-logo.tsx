"use client";

import * as React from "react";
import { StoreIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Square album-mounted shop logo with fallback icon when missing or expired. */
export function ShopLogo({
  alt,
  logoUrl,
  className,
}: {
  alt: string;
  logoUrl: string | null;
  className?: string;
}) {
  const [failed, setFailed] = React.useState<string | null>(null);
  const logo = logoUrl !== failed ? logoUrl : null;

  return (
    <div
      className={cn(
        "size-20 shrink-0 rounded-[3px] bg-moon p-1.5 ring-1 ring-border sm:size-24",
        className,
      )}
    >
      <div className="flex size-full items-center justify-center overflow-hidden rounded-[3px] bg-muted text-muted-foreground">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- presigned S3 link
          <img
            src={logo}
            alt={alt}
            onError={() => setFailed(logo)}
            className="size-full object-cover"
          />
        ) : (
          <StoreIcon aria-hidden="true" className="size-1/2" />
        )}
      </div>
    </div>
  );
}
