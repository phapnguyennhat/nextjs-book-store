"use client";

import * as React from "react";
import { ImageIcon, ImageOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * Plain <img> (presigned S3 links aren't worth configuring next/image remotePatterns for). No link, or one that fails
 * to load (file missing from storage, expired link), shows a plain placeholder. With `markError` a failed load is
 * marked in red with a "replace it" tooltip instead, where the seller can act on it (the edit dialog).
 */
export function ImageWithFallback({
  src,
  alt,
  className,
  markError,
}: {
  src: string | undefined;
  alt: string;
  className?: string;
  markError?: boolean;
}) {
  const t = useTranslations("SellerBooks");
  // Remembers which link failed, so a new link (refetched list) gets a fresh try.
  const [failed, setFailed] = React.useState<string | null>(null);

  if (!src || (failed === src && !markError)) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
      >
        <ImageIcon className="size-4" />
      </span>
    );
  }

  if (failed === src) {
    const hint = t("imageErrorHint");
    return (
      <span
        role="img"
        aria-label={alt ? `${alt}: ${hint}` : hint}
        title={hint}
        className={cn(
          "flex items-center justify-center bg-destructive/10 text-destructive",
          className,
        )}
      >
        <ImageOffIcon aria-hidden="true" className="size-5" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(src)}
      className={cn("object-cover", className)}
    />
  );
}
