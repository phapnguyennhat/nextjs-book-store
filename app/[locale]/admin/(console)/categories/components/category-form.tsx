"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { Category } from "@/lib/api/category";
import { applyApiError } from "@/lib/api/form-errors";
import {
  createCategorySchema,
  type CategoryValues,
} from "@/lib/validations/category";

import { useSaveCategory } from "../hooks/use-category-queries";
import { CategoryImageField } from "./category-image-field";

const FIELDS = ["nameEn", "nameVi", "imageKey"] as const;

/** Both names and the image. Saving waits for the list to refetch, then closes. */
export function CategoryForm({
  category,
  onBusyChange,
  onCancel,
  onDone,
}: {
  category: Category | null;
  onBusyChange: (busy: boolean) => void;
  onCancel: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("AdminCategories.form");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const save = useSaveCategory();
  const [uploading, setUploading] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createCategorySchema(tv), [tv]);
  const form = useForm<CategoryValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameEn: category?.nameEn ?? "",
      nameVi: category?.nameVi ?? "",
      imageKey: category?.imageKey ?? "",
    },
  });
  const busy = save.isPending || uploading;

  React.useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  async function onSubmit(values: CategoryValues) {
    setFormError(null);
    try {
      await save.mutateAsync({ id: category?.id, body: values });
      onDone();
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          FIELDS,
          { network: te("network"), unexpected: te("unexpected") },
          { "category.image-invalid": "imageKey" },
        ),
      );
    }
  }

  const name = (field: "nameEn" | "nameVi") => (
    <Controller
      name={field}
      control={form.control}
      render={({ field: input, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`category-${field}`}>{t(field)}</FieldLabel>
          <Input
            {...input}
            id={`category-${field}`}
            maxLength={100}
            placeholder={t(`${field}Placeholder`)}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      {name("nameEn")}
      {name("nameVi")}
      <Controller
        name="imageKey"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="category-image">{t("image")}</FieldLabel>
            <CategoryImageField
              id="category-image"
              value={field.value}
              savedUrl={category?.imageUrl ?? undefined}
              onChange={field.onChange}
              onBusyChange={setUploading}
              invalid={fieldState.invalid}
              disabled={save.isPending}
              describedBy="category-image-hint"
            />
            {fieldState.invalid ? (
              <FieldError errors={[fieldState.error]} />
            ) : (
              <FieldDescription id="category-image-hint">
                {t("imageHint")}
              </FieldDescription>
            )}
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
          {t("cancel")}
        </Button>
        <Button type="submit" disabled={busy}>
          {save.isPending && <Spinner data-icon="inline-start" />}
          {category ? t("save") : t("create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
