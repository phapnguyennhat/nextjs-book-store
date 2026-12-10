"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Full-size photo viewer modal with swipeable carousel navigation and thumbnail strip. */
export function BookImageViewerDialog({
  open,
  onOpenChange,
  urls,
  title,
  initialIndex,
  onIndexChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  urls: string[];
  title: string;
  initialIndex: number;
  onIndexChange?: (index: number) => void;
}) {
  const t = useTranslations("BookPage");
  const [api, setApi] = React.useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = React.useState(initialIndex);
  const onIndexChangeRef = React.useRef(onIndexChange);

  React.useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  }, [onIndexChange]);

  // Reset the visible counter when opening on a newly selected image (during render, not in an effect).
  const [shown, setShown] = React.useState({ open, index: initialIndex });
  if (open !== shown.open || (open && initialIndex !== shown.index)) {
    setShown({ open, index: initialIndex });
    if (open) {
      setActiveIndex(initialIndex);
    }
  }

  React.useEffect(() => {
    if (!api) return;
    const handleSelect = () => {
      const next = api.selectedScrollSnap();
      setActiveIndex(next);
      onIndexChangeRef.current?.(next);
    };
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);
    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  React.useEffect(() => {
    if (!open || !api) return;
    api.scrollTo(initialIndex, true);
  }, [open, initialIndex, api]);

  const carouselOpts = React.useMemo(
    () => ({
      startIndex: initialIndex,
      loop: urls.length > 1,
      watchDrag: urls.length > 1,
    }),
    [initialIndex, urls.length],
  );

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || !api || urls.length <= 1) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      api.scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      api.scrollNext();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onKeyDown={handleDialogKeyDown}
        className="max-h-[95dvh] gap-4 p-4 sm:max-w-3xl sm:p-6"
      >
        <DialogHeader className="flex-row items-center justify-between gap-3 pr-10">
          <DialogTitle className="truncate text-base font-semibold">
            {title}
          </DialogTitle>
          {urls.length > 1 && (
            <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
              {t("photoCounter", {
                current: activeIndex + 1,
                total: urls.length,
              })}
            </span>
          )}
          <DialogDescription className="sr-only">
            {t("viewerDescription")}
          </DialogDescription>
        </DialogHeader>

        <Carousel
          setApi={setApi}
          opts={carouselOpts}
          className="w-full"
        >
          <CarouselContent
            className={cn(urls.length > 1 && "cursor-grab active:cursor-grabbing")}
          >
            {urls.map((url, i) => (
              <CarouselItem key={url}>
                <div className="flex h-[55dvh] w-full items-center justify-center overflow-hidden rounded-md bg-muted sm:h-[65dvh]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={
                      i === 0
                        ? t("coverAlt", { title })
                        : t("photoAlt", { title, n: i + 1 })
                    }
                    draggable={false}
                    className="size-full object-contain select-none"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {urls.length > 1 && (
            <>
              <CarouselPrevious
                size="icon"
                aria-label={t("previousPhoto")}
                className="left-3 bg-background/90 backdrop-blur-xs"
              />
              <CarouselNext
                size="icon"
                aria-label={t("nextPhoto")}
                className="right-3 bg-background/90 backdrop-blur-xs"
              />
            </>
          )}
        </Carousel>

        {urls.length > 1 && (
          <ul className="flex justify-center gap-2 overflow-x-auto py-1">
            {urls.map((url, i) => (
              <li key={url} className="shrink-0">
                <button
                  type="button"
                  onClick={() => api?.scrollTo(i)}
                  aria-pressed={i === activeIndex}
                  aria-label={t("showPhoto", { n: i + 1, total: urls.length })}
                  className={cn(
                    "block aspect-[2/3] w-11 overflow-hidden rounded-[3px] ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    i === activeIndex
                      ? "ring-2 ring-foreground"
                      : "opacity-60 hover:opacity-100",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt=""
                    draggable={false}
                    className="size-full object-cover select-none"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
