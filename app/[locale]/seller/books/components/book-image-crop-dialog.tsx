"use client";

import * as React from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { COVER_ASPECT } from "../lib/crop-image";

/**
 * Frames one picked image in the 2:3 cover shape: drag to move, zoom with the slider, wheel or pinch.
 * `onCrop` gets the chosen area in the source image's pixels; closing without it skips the image.
 */
export function BookImageCropDialog({
  file,
  onCrop,
  onSkip,
}: {
  file: File | null;
  onCrop: (area: Area) => void;
  onSkip: () => void;
}) {
  const t = useTranslations("SellerBooks.form");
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
          <DialogTitle>{t("cropTitle")}</DialogTitle>
          <DialogDescription>{t("cropHint")}</DialogDescription>
        </DialogHeader>
        <div className="relative mx-auto aspect-[2/3] w-full max-w-72 overflow-hidden rounded-md bg-muted">
          {url && (
            <Cropper
              image={url}
              crop={crop}
              zoom={zoom}
              aspect={COVER_ASPECT}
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
            {t("cropSkip")}
          </Button>
          <Button
            type="button"
            onClick={() => area.current && onCrop(area.current)}
          >
            {t("cropApply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
