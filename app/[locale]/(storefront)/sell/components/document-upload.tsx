"use client";

import * as React from "react";
import { FileTextIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api/client";
import { uploadDocument, type DocumentType } from "@/lib/api/shop";
import { cn } from "@/lib/utils";
import { MAX_DOCUMENT_BYTES } from "@/lib/validations/shop";

const IMAGE_TYPES = ["image/jpeg", "image/png"];

/**
 * One KYC document: picks a file, uploads it to S3 right away and reports the key. The key is saved with the
 * next draft save, so an upload alone changes nothing on the KYC.
 */
export function DocumentUpload({
  id,
  type,
  savedUrl,
  value,
  onChange,
  invalid,
  disabled,
  describedBy,
}: {
  id: string;
  type: DocumentType;
  /** Presigned link to the saved document, if any (expires in minutes; fine for a preview). */
  savedUrl?: string;
  value: string;
  onChange: (key: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("Kyc.upload");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const format = useFormatter();
  const accepted =
    type === "BUSINESS_LICENSE"
      ? [...IMAGE_TYPES, "application/pdf"]
      : IMAGE_TYPES;
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [local, setLocal] = React.useState<{
    url: string;
    pdf: boolean;
    name?: string;
    size?: number;
  } | null>(null);
  // The license may be a PDF, so it gets a short drop zone and a file card instead of an image preview.
  const compact = type === "BUSINESS_LICENSE";

  React.useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local.url);
    },
    [local],
  );

  const [dragging, setDragging] = React.useState(false);
  const blocked = busy || !!disabled;

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!accepted.includes(file.type)) return setError(t("wrongType"));
    if (file.size > MAX_DOCUMENT_BYTES) return setError(t("tooBig"));
    setBusy(true);
    try {
      const key = await uploadDocument(type, file, locale);
      setLocal({
        url: URL.createObjectURL(file),
        pdf: file.type === "application/pdf",
        name: file.name,
        size: file.size,
      });
      onChange(key);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.problem.detail ?? t("failed"))
          : te("network"),
      );
    } finally {
      setBusy(false);
    }
  }

  const preview =
    local ?? (value && savedUrl ? { url: savedUrl, pdf: false } : null);

  return (
    <div className="flex flex-col gap-2">
      {/* Drop target is a mouse convenience; the file button below stays the accessible path. */}
      <div
        onDragOver={(e) => {
          if (blocked) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!blocked) void pick(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted/50 transition-colors",
          invalid && "border-destructive",
          compact ? "h-20 gap-2 text-sm text-muted-foreground" : "aspect-[3/2]",
          dragging && "border-ring bg-ring/10",
        )}
      >
        {compact ? (
          <>
            <UploadIcon aria-hidden="true" className="size-4" />
            {t("dropHint")}
          </>
        ) : preview && !preview.pdf ? (
          // Plain <img>: presigned S3 links aren't worth configuring next/image remotePatterns for.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview.url}
            alt={t("previewAlt")}
            className="size-full object-cover"
            // A saved PDF license comes back as a link with no type info: fall back to the file icon.
            onError={() => setLocal((l) => l ?? { url: "", pdf: true })}
          />
        ) : preview?.pdf || value ? (
          <FileTextIcon
            aria-hidden="true"
            className="size-8 text-muted-foreground"
          />
        ) : (
          <ImageIcon
            aria-hidden="true"
            className="size-8 text-muted-foreground"
          />
        )}
      </div>
      <label
        className={cn(
          buttonVariants({ variant: "outline" }),
          "relative w-full cursor-pointer focus-within:ring-3 focus-within:ring-ring/50",
          blocked && "pointer-events-none opacity-50",
        )}
      >
        <input
          id={id}
          type="file"
          accept={accepted.join(",")}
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
      {compact && value && (
        <div className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm">
          <FileTextIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            {preview?.url ? (
              <a
                href={preview.url}
                target="_blank"
                rel="noreferrer"
                className="truncate underline-offset-4 hover:underline"
              >
                {local?.name ?? t("savedFile")}
              </a>
            ) : (
              <span className="truncate">{local?.name ?? t("savedFile")}</span>
            )}
            {/* Only known for a file picked this session; the saved document comes back as a bare link. */}
            {local?.size !== undefined && (
              <span className="text-xs text-muted-foreground">
                {format.number(
                  local.size / 1024 ** (local.size < 1024 ** 2 ? 1 : 2),
                  {
                    maximumFractionDigits: 1,
                  },
                )}{" "}
                {local.size < 1024 ** 2 ? "KB" : "MB"}
              </span>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={blocked}
            aria-label={t("remove")}
            onClick={() => {
              setLocal(null);
              onChange("");
            }}
          >
            <XIcon />
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
