"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { BookImageViewerDialog } from "./book-image-viewer-dialog";

/** The chosen photo in the album mount, with a thumbnail strip to switch photos and a click-to-open carousel viewer. */
export function BookGallery({ urls, title }: { urls: string[]; title: string }) {
  const t = useTranslations("BookPage");
  const [current, setCurrent] = React.useState(0);
  const [viewerOpen, setViewerOpen] = React.useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = React.useState(0);

  if (urls.length === 0) return null;

  const openViewer = (index: number) => {
    setViewerInitialIndex(index);
    setViewerOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 md:sticky md:top-24 md:self-start">
      <button
        type="button"
        onClick={() => openViewer(current)}
        aria-label={t("openViewer", { n: current + 1, total: urls.length })}
        className="relative block w-full cursor-zoom-in rounded-[3px] bg-moon p-[7%] text-left ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="block aspect-[2/3] overflow-hidden rounded-[3px] bg-muted">
          {/* Plain <img>: presigned S3 links aren't worth configuring next/image remotePatterns for. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={urls[current]}
            alt={current === 0 ? t("coverAlt", { title }) : t("photoAlt", { title, n: current + 1 })}
            fetchPriority={current === 0 ? "high" : undefined}
            className="size-full object-cover"
          />
        </span>
        <span className="pointer-events-none absolute top-[4%] left-[4%] z-10 size-[16%] bg-night/80 [clip-path:polygon(0_0,100%_0,0_100%)]" />
        <span className="pointer-events-none absolute right-[4%] bottom-[4%] z-10 size-[16%] bg-night/80 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
      </button>
      {urls.length > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {urls.map((url, i) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-pressed={i === current}
                aria-label={t("showPhoto", { n: i + 1, total: urls.length })}
                className={cn(
                  "block aspect-[2/3] w-full overflow-hidden rounded-[3px] ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  i === current ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <BookImageViewerDialog
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        urls={urls}
        title={title}
        initialIndex={viewerInitialIndex}
        onIndexChange={setCurrent}
      />
    </div>
  );
}
