"use client";

import * as React from "react";
import { ImageIcon, UploadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { uploadCategoryImage } from "@/lib/api/category";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import {
  CATEGORY_IMAGE_TYPES,
  MAX_CATEGORY_IMAGE_BYTES,
} from "@/lib/validations/category";

/** Picks an image, uploads it to S3 right away and reports the key. Nothing changes until the form is saved. */
export function CategoryImageField({
  id,
  value,
  savedUrl,
  onChange,
  onBusyChange,
  invalid,
  disabled,
  describedBy,
}: {
  id: string;
  value: string;
  /** Presigned link to the saved image, for the preview. */
  savedUrl?: string;
  onChange: (key: string) => void;
  onBusyChange: (busy: boolean) => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("AdminCategories.form");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [localUrl, setLocalUrl] = React.useState<string | null>(null);
  const blocked = busy || !!disabled;

  React.useEffect(
    () => () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    },
    [localUrl],
  );

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!CATEGORY_IMAGE_TYPES.includes(file.type))
      return setError(t("wrongType"));
    if (file.size > MAX_CATEGORY_IMAGE_BYTES) return setError(t("tooBig"));
    setBusy(true);
    onBusyChange(true);
    try {
      const key = await uploadCategoryImage(file, locale);
      setLocalUrl(URL.createObjectURL(file));
      onChange(key);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.problem.detail ?? t("uploadFailed"))
          : te("network"),
      );
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  const preview = localUrl ?? (value ? savedUrl : undefined);

  return (
    <div className="flex items-center gap-4">
      <div
        className={cn(
          "flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted/50",
          invalid && "border-destructive",
        )}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt={t("imageAlt")}
            className="size-full object-cover"
          />
        ) : (
          <ImageIcon
            aria-hidden="true"
            className="size-6 text-muted-foreground"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <label
          className={cn(
            buttonVariants({ variant: "outline" }),
            "relative cursor-pointer focus-within:ring-3 focus-within:ring-ring/50",
            blocked && "pointer-events-none opacity-50",
          )}
        >
          <input
            id={id}
            type="file"
            accept={CATEGORY_IMAGE_TYPES.join(",")}
            disabled={blocked}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // picking the same file again still fires change
              void pick(file);
            }}
            className="sr-only"
          />
          {busy ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <UploadIcon data-icon="inline-start" />
          )}
          {busy ? t("uploading") : value ? t("replace") : t("choose")}
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
