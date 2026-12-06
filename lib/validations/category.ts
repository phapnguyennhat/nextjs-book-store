import { z } from "zod";

import type { ValidationT } from "./auth.ts";

// Mirror the backend's CategoryRequest / CategoryService limits.
export const CATEGORY_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_CATEGORY_IMAGE_BYTES = 5 * 1024 * 1024;

const name = (t: ValidationT) =>
  z
    .string()
    .trim()
    .min(1, { error: t("required"), abort: true })
    .max(100, t("tooLong", { max: 100 }));

export const createCategorySchema = (t: ValidationT) =>
  z.object({
    nameEn: name(t),
    nameVi: name(t),
    imageKey: z.string().min(1, t("imageRequired")),
  });

export type CategoryValues = z.output<ReturnType<typeof createCategorySchema>>;
