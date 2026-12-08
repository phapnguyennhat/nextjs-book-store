"use client";

import * as React from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Frames one picked image in the `aspect` shape (width / height): drag to move, zoom with the slider, wheel or pinch.
 * `onCrop` gets the chosen area in the source image's pixels; closing without it calls `onSkip`.
 */
export function ImageCropDialog({
  file,
  aspect,
  hint,
  skipLabel,
  frameClassName,
  onCrop,
  onSkip,
}: {
  file: File | null;
  aspect: number;
  hint: string;
  skipLabel: string;
  /** Sizes the frame; give it the same aspect ratio as `aspect`. */
  frameClassName: string;
  onCrop: (area: Area) => void;
  onSkip: () => void;
}) {
  const t = useTranslations("ImageCrop");
  const [crop, setCrop] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const area = React.useRef<Area | null>(null);
  const url = React.useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );
  React.useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  // A new file starts centred and unzoomed (state adjusted during render, not in an effect).
  const [shown, setShown] = React.useState(file);
  if (file !== shown) {
    setShown(file);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  return (
    <Dialog open={!!file} onOpenChange={(open) => !open && onSkip()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{hint}</DialogDescription>
        </DialogHeader>
        <div
          className={cn(
            "relative mx-auto w-full overflow-hidden rounded-md bg-muted",
            frameClassName,
          )}
        >
          {url && (
            <Cropper
              image={url}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              objectFit="cover"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => (area.current = pixels)}
            />
          )}
        </div>
        <input
          type="range"
          aria-label={t("zoom")}
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onSkip}>
            {skipLabel}
          </Button>
          <Button
            type="button"
            onClick={() => area.current && onCrop(area.current)}
          >
            {t("apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
