"use client";

import * as React from "react";
import { ImagePlusIcon, RefreshCwIcon, XIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { uploadBookImage } from "@/lib/api/book";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import {
  BOOK_IMAGE_TYPES,
  MAX_BOOK_IMAGE_BYTES,
  MAX_BOOK_IMAGES,
  type BookImage,
} from "@/lib/validations/book";

import { ImageWithFallback } from "./image-with-fallback";

const ACCEPT = BOOK_IMAGE_TYPES.join(",");

/**
 * Up to 5 images, the first is the cover. Each can be removed or replaced in place (keeping its position, so a
 * replaced cover stays the cover). Picks upload to S3 right away; nothing is saved until the form is.
 */
export function BookImagesField({
  id,
  value,
  onChange,
  onBusyChange,
  invalid,
  disabled,
  describedBy,
}: {
  id: string;
  value: BookImage[];
  onChange: (images: BookImage[]) => void;
  onBusyChange: (busy: boolean) => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("SellerBooks.form");
  const te = useTranslations("Errors");
  const locale = useLocale();
  // Which slot is uploading: an image's index when replacing it, "add" for new ones.
  const [uploading, setUploading] = React.useState<number | "add" | null>(
    null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const previews = React.useRef<string[]>([]);
  const blocked = uploading !== null || !!disabled;
  const room = MAX_BOOK_IMAGES - value.length;

  React.useEffect(
    () => () => previews.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  /** Checks and uploads `files`, then hands the new images to `apply`. False when nothing was uploaded. */
  async function upload(
    files: File[],
    slot: number | "add",
    apply: (added: BookImage[]) => BookImage[],
  ) {
    setError(null);
    if (files.some((f) => !BOOK_IMAGE_TYPES.includes(f.type))) {
      setError(t("wrongType"));
      return false;
    }
    if (files.some((f) => f.size > MAX_BOOK_IMAGE_BYTES)) {
      setError(t("tooBig"));
      return false;
    }
    setUploading(slot);
    onBusyChange(true);
    try {
      const added = await Promise.all(
        files.map(async (file) => {
          const key = await uploadBookImage(file, locale);
          const url = URL.createObjectURL(file);
          previews.current.push(url);
          return { key, url };
        }),
      );
      onChange(apply(added)); // the field is blocked meanwhile, so `value` is still current
      return true;
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.problem.detail ?? t("uploadFailed"))
          : te("network"),
      );
      return false;
    } finally {
      setUploading(null);
      onBusyChange(false);
    }
  }

  async function add(files: File[]) {
    if (files.length === 0) return;
    const ok = await upload(files.slice(0, room), "add", (added) => [
      ...value,
      ...added,
    ]);
    if (ok && files.length > room) setError(t("tooMany"));
  }

  function replace(index: number, file: File | undefined) {
    if (!file) return;
    void upload([file], index, ([image]) =>
      value.map((v, i) => (i === index ? image : v)),
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-3">
        {value.map((image, i) => (
          <li
            key={image.key}
            className="relative h-32 w-24 overflow-hidden rounded-md border border-input bg-muted"
          >
            <ImageWithFallback
              src={image.url}
              alt={t("imageAlt", { n: i + 1 })}
              className="size-full"
              markError
            />
            {uploading === i && (
              <span className="absolute inset-0 flex items-center justify-center bg-background/70">
                <Spinner className="size-5" aria-label={t("uploading")} />
              </span>
            )}
            {i === 0 && (
              <Badge className="absolute bottom-1 left-1">{t("cover")}</Badge>
            )}
            <Button
              type="button"
              variant="secondary"
              size="icon-xs"
              aria-label={t("removeImage", { n: i + 1 })}
              title={t("removeImage", { n: i + 1 })}
              disabled={blocked}
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute top-1 right-1 rounded-full"
            >
              <XIcon />
            </Button>
            <label
              title={t("replaceImage", { n: i + 1 })}
              className={cn(
                buttonVariants({ variant: "secondary", size: "icon-xs" }),
                "absolute right-1 bottom-1 cursor-pointer rounded-full focus-within:ring-3 focus-within:ring-ring/50",
                blocked && "pointer-events-none opacity-50",
              )}
            >
              <input
                type="file"
                accept={ACCEPT}
                disabled={blocked}
                aria-label={t("replaceImage", { n: i + 1 })}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = ""; // picking the same file again still fires change
                  replace(i, file);
                }}
                className="sr-only"
              />
              <RefreshCwIcon aria-hidden="true" />
            </label>
          </li>
        ))}
        {room > 0 && (
          <li>
            <label
              className={cn(
                "flex h-32 w-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-input bg-muted/40 text-center text-xs text-muted-foreground transition-colors hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50",
                invalid && "border-destructive",
                blocked && "pointer-events-none opacity-50",
              )}
            >
              <input
                id={id}
                type="file"
                multiple
                accept={ACCEPT}
                disabled={blocked}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = ""; // picking the same file again still fires change
                  void add(files);
                }}
                className="sr-only"
              />
              {uploading === "add" ? (
                <Spinner className="size-5" />
              ) : (
                <ImagePlusIcon aria-hidden="true" className="size-5" />
              )}
              {uploading === "add" ? t("uploading") : t("addImages")}
            </label>
          </li>
        )}
      </ul>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
