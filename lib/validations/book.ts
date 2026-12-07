import { z } from "zod";

import { BOOK_LANGUAGES } from "../api/book.ts";
import type { ValidationT } from "./auth.ts";

// Mirror the backend's BookRequest / BookService limits.
export const BOOK_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BOOK_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_BOOK_IMAGES = 5;

const text = (t: ValidationT) =>
  z
    .string()
    .trim()
    .min(1, { error: t("required"), abort: true })
    .max(255, t("tooLong", { max: 255 }));

/** Digits only (no separators), within [min, max]. */
const whole = (min: number, max: number, message: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,10}$/, message)
    .transform(Number)
    .refine((n) => n >= min && n <= max, message);

export const createBookSchema = (t: ValidationT) =>
  z
    .object({
      title: text(t),
      author: text(t),
      categoryId: z.string().min(1, t("required")).transform(Number),
      language: z.enum(BOOK_LANGUAGES),
      description: z.string().max(20_000, t("tooLong", { max: 20_000 })),
      stock: whole(0, 1_000_000, t("stockInvalid")),
      price: whole(1, 1_000_000_000, t("priceInvalid")),
      discountedPrice: z.union([
        z.string().trim().length(0).transform(() => null),
        whole(1, 1_000_000_000, t("priceInvalid")),
      ]),
      // url: presigned or local preview, for the form only
      images: z
        .array(z.object({ key: z.string(), url: z.string() }))
        .min(1, t("imagesRequired"))
        .max(MAX_BOOK_IMAGES),
    })
    .refine(
      (v) => v.discountedPrice === null || v.discountedPrice < v.price,
      { path: ["discountedPrice"], message: t("discountTooHigh") },
    );

export type BookFormInput = z.input<ReturnType<typeof createBookSchema>>;
export type BookFormValues = z.output<ReturnType<typeof createBookSchema>>;
export type BookImage = BookFormInput["images"][number];
