"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ImageUpIcon, StoreIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Area } from "react-easy-crop";
import { toast } from "sonner";

import { ImageCropDialog } from "@/components/seller/image-crop-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useMyShop } from "@/hooks/use-my-shop";
import { ApiError, NetworkError } from "@/lib/api/client";
import { uploadLogo } from "@/lib/api/shop";
import { cropImage, LOGO_ASPECT } from "@/lib/crop-image";
import { cn } from "@/lib/utils";

// Same rules as the backend (ShopService.LOGO_TYPES / MAX_LOGO_SIZE).
const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const LOGO_SIZE = 512; // px, square; plenty for a store page avatar

/** The shop's logo: pick an image, frame it as a square, and it is uploaded and saved right away. */
export function ShopLogoCard() {
  const t = useTranslations("Seller.profile");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { data: shop } = useMyShop();
  const [picked, setPicked] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (!shop) return null;

  function pick(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setError(t("logoWrongType"));
    setPicked(file);
  }

  async function save(area: Area) {
    if (!picked) return;
    const source = picked;
    setPicked(null);
    setUploading(true);
    try {
      const file = await cropImage(source, area, LOGO_ASPECT, LOGO_SIZE);
      if (file.size > MAX_LOGO_BYTES) return setError(t("logoTooBig"));
      const saved = await uploadLogo(file, locale);
      queryClient.setQueryData(["my-shop", locale], saved);
      toast.success(t("logoSaved"));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.problem.detail ?? t("logoFailed"))
          : err instanceof NetworkError
            ? te("network")
            : t("logoFailed"),
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card className="mt-8 max-w-2xl">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="relative size-24 rounded-xl after:rounded-xl">
          {shop.logoUrl && (
            <AvatarImage
              src={shop.logoUrl}
              alt={t("logoAlt", { name: shop.name })}
              className="rounded-xl"
            />
          )}
          <AvatarFallback className="rounded-xl">
            <StoreIcon aria-hidden="true" className="size-8" />
          </AvatarFallback>
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/70">
              <Spinner className="size-6" aria-label={t("logoUploading")} />
            </span>
          )}
        </Avatar>
        <div className="flex flex-col items-start gap-2">
          <h2 className="font-semibold">{t("logoTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("logoHint")}</p>
          <label
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "cursor-pointer focus-within:ring-3 focus-within:ring-ring/50",
              uploading && "pointer-events-none opacity-50",
            )}
          >
            <input
              type="file"
              accept={LOGO_TYPES.join(",")}
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = ""; // picking the same file again still fires change
                pick(file);
              }}
              className="sr-only"
            />
            <ImageUpIcon aria-hidden="true" />
            {uploading
              ? t("logoUploading")
              : shop.logoUrl
                ? t("logoReplace")
                : t("logoUpload")}
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </CardContent>
      <ImageCropDialog
        file={picked}
        aspect={LOGO_ASPECT}
        hint={t("logoCropHint")}
        skipLabel={t("logoCropCancel")}
        frameClassName="aspect-square max-w-72"
        onCrop={(area) => void save(area)}
        onSkip={() => setPicked(null)}
      />
    </Card>
  );
}
