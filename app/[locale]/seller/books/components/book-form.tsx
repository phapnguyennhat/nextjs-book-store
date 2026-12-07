"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Controller, useForm, type Path } from "react-hook-form";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { BOOK_LANGUAGES, type Book } from "@/lib/api/book";
import { applyApiError } from "@/lib/api/form-errors";
import {
  createBookSchema,
  type BookFormInput,
  type BookFormValues,
} from "@/lib/validations/book";

import { useCategoryOptions, useSaveBook } from "../hooks/use-book-queries";
import { AmountInput } from "./amount-input";
import { BookImagesField } from "./book-images-field";
import { RichTextEditor } from "./rich-text-editor";

// Field names the backend reports validation errors under; imageKeys maps to the images field below.
const FIELDS = [
  "title",
  "author",
  "categoryId",
  "language",
  "description",
  "stock",
  "price",
  "discountedPrice",
  "images",
] as const satisfies readonly Path<BookFormInput>[];

/** Every book field. Saving waits for the list to refetch, then closes. */
export function BookForm({
  book,
  onBusyChange,
  onCancel,
  onDone,
}: {
  book: Book | null;
  onBusyChange: (busy: boolean) => void;
  onCancel: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("SellerBooks");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const vi = useLocale() === "vi";
  const save = useSaveBook();
  const categories = useCategoryOptions().data ?? [];
  const [uploading, setUploading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createBookSchema(tv), [tv]);
  const form = useForm<BookFormInput, unknown, BookFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: book?.title ?? "",
      author: book?.author ?? "",
      categoryId: book ? String(book.categoryId) : "",
      language: book?.language ?? "VI",
      description: book?.description ?? "",
      stock: book ? String(book.stock) : "",
      price: book ? String(book.price) : "",
      discountedPrice: book?.discountedPrice ? String(book.discountedPrice) : "",
      images:
        book?.imageKeys.map((key, i) => ({ key, url: book.imageUrls[i] })) ??
        [],
    },
  });
  const busy = save.isPending || uploading;

  React.useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  async function onSubmit({ images, ...values }: BookFormValues) {
    setFormError(null);
    try {
      await save.mutateAsync({
        id: book?.id,
        body: { ...values, imageKeys: images.map((i) => i.key) },
      });
      toast.success(t(book ? "toast.saved" : "toast.created"));
      onDone();
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          FIELDS,
          { network: te("network"), unexpected: te("unexpected") },
          {
            "book.image-invalid": "images",
            "book.category-invalid": "categoryId",
          },
        ),
      );
    }
  }

  const categoryItems = categories.map((c) => ({
    value: String(c.id),
    label: vi ? c.nameVi : c.nameEn,
  }));
  const languageItems = BOOK_LANGUAGES.map((l) => ({
    value: l,
    label: t(`languages.${l}`),
  }));

  const text = (
    name: "title" | "author" | "stock" | "price" | "discountedPrice",
    props: React.ComponentProps<typeof Input> = {},
    hint?: string,
  ) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`book-${name}`}>{t(`form.${name}`)}</FieldLabel>
          {name === "price" || name === "discountedPrice" ? (
            <AmountInput
              {...field}
              id={`book-${name}`}
              aria-invalid={fieldState.invalid}
            />
          ) : (
            <Input
              {...field}
              {...props}
              id={`book-${name}`}
              aria-invalid={fieldState.invalid}
            />
          )}
          {fieldState.invalid ? (
            <FieldError errors={[fieldState.error]} />
          ) : (
            hint && <FieldDescription>{hint}</FieldDescription>
          )}
        </Field>
      )}
    />
  );

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      {text("title", { maxLength: 255 })}
      <div className="grid gap-5 sm:grid-cols-2">
        {text("author", { maxLength: 255 })}
        <Controller
          name="categoryId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="book-categoryId">
                {t("form.category")}
              </FieldLabel>
              <Select
                items={categoryItems}
                value={field.value || null}
                onValueChange={(v) => field.onChange(v ?? "")}
              >
                <SelectTrigger
                  id="book-categoryId"
                  className="w-full"
                  aria-invalid={fieldState.invalid}
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder={t("form.categoryPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {categoryItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="language"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="book-language">
                {t("form.language")}
              </FieldLabel>
              <Select
                items={languageItems}
                value={field.value}
                onValueChange={(v) => v && field.onChange(v)}
              >
                <SelectTrigger id="book-language" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {languageItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {text("stock", { inputMode: "numeric", autoComplete: "off" })}
        {text("price")}
        {text("discountedPrice", {}, t("form.discountedPriceHint"))}
      </div>

      <Controller
        name="images"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="book-images">{t("form.images")}</FieldLabel>
            <BookImagesField
              id="book-images"
              value={field.value}
              onChange={field.onChange}
              onBusyChange={setUploading}
              invalid={fieldState.invalid}
              disabled={save.isPending}
              describedBy="book-images-hint"
            />
            {fieldState.invalid ? (
              <FieldError errors={[fieldState.error]} />
            ) : (
              <FieldDescription id="book-images-hint">
                {t("form.imagesHint")}
              </FieldDescription>
            )}
          </Field>
        )}
      />

      <Controller
        name="description"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            {/* A contenteditable can't be a label's control: the editor points back with aria-labelledby. */}
            <FieldLabel id="book-description-label">
              {t("form.descriptionLabel")}
            </FieldLabel>
            <RichTextEditor
              id="book-description"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              labelledBy="book-description-label"
              invalid={fieldState.invalid}
              disabled={save.isPending}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {formError && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          {t("form.cancel")}
        </Button>
        <Button type="submit" disabled={busy}>
          {save.isPending && <Spinner data-icon="inline-start" />}
          {book ? t("form.save") : t("form.create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
