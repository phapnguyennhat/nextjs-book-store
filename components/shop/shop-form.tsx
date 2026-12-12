"use client";

import * as React from "react";
import { Controller, useForm, useWatch, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AddressPickerDialog } from "@/components/address/address-picker-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { applyApiError } from "@/lib/api/form-errors";
import { createShop, updateShop, type MyShop } from "@/lib/api/shop";
import {
  createShopSchema,
  toShopRequest,
  type ShopValues,
} from "@/lib/validations/shop";

const FIELDS = [
  "name",
  "slug",
  "description",
  "phone",
  "email",
  "pickupAddress",
] as const satisfies readonly Path<ShopValues>[];

/**
 * The store itself: step 1 of selling, and the seller console's shop profile. Creates it, or edits it when
 * `shop` is given. `submitLabel` replaces the wizard's "next step" button for a plain save.
 */
export function ShopForm({
  shop,
  defaultEmail,
  submitLabel,
  onSaved,
}: {
  shop?: MyShop;
  defaultEmail: string;
  submitLabel?: string;
  onSaved: (shop: MyShop) => void;
}) {
  const t = useTranslations("Shop");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const schema = React.useMemo(() => createShopSchema(tv), [tv]);
  const form = useForm<ShopValues>({
    resolver: zodResolver(schema),
    defaultValues: shop
      ? {
          name: shop.name,
          slug: shop.slug,
          description: shop.description ?? "",
          phone: shop.phone,
          email: shop.email,
          // a shop from before the map picker has no coordinates: leave the field empty so it must be picked again
          pickupAddress: shop.pickupLat === null ? "" : shop.pickupAddress,
          pickupLat: shop.pickupLat ?? undefined,
          pickupLng: shop.pickupLng ?? undefined,
        }
      : {
          name: "",
          slug: "",
          description: "",
          phone: "",
          email: defaultEmail,
          pickupAddress: "",
        },
  });

  const slug = useWatch({ control: form.control, name: "slug" });
  const [pickupAddress, pickupLat, pickupLng] = useWatch({
    control: form.control,
    name: ["pickupAddress", "pickupLat", "pickupLng"],
  });
  const shopUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/shops/${slug || t("slug.placeholder")}`;

  async function onSubmit(values: ShopValues) {
    setFormError(null);
    try {
      const body = toShopRequest(values);
      onSaved(
        await (shop ? updateShop(body, locale) : createShop(body, locale)),
      );
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          FIELDS,
          { network: te("network"), unexpected: te("unexpected") },
          { "shop.slug-taken": "slug" },
        ),
      );
    }
  }

  const text = (
    name: (typeof FIELDS)[number],
    props: React.ComponentProps<typeof Input> = {},
    hint?: string,
  ) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`shop-${name}`}>{t(`${name}.label`)}</FieldLabel>
          {name === "description" ? (
            <Textarea
              {...field}
              id={`shop-${name}`}
              rows={3}
              aria-invalid={fieldState.invalid}
            />
          ) : (
            <Input
              {...field}
              {...props}
              // Slugs are lowercase-only; fold as the user types instead of rejecting on submit.
              onChange={(e) =>
                field.onChange(
                  name === "slug" ? e.target.value.toLowerCase() : e,
                )
              }
              id={`shop-${name}`}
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
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {formError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}
        {text("name", { autoComplete: "organization" })}
        {text(
          "slug",
          { autoCapitalize: "none", spellCheck: false },
          t("slug.hint", { url: shopUrl }),
        )}
        {text("description", {}, t("description.hint"))}
        <div className="grid gap-5 sm:grid-cols-2">
          {text("phone", {
            type: "tel",
            inputMode: "tel",
            autoComplete: "tel",
          })}
          {text("email", {
            type: "email",
            inputMode: "email",
            autoComplete: "email",
          })}
        </div>
        {/* read-only on purpose: the address can only come from a VietMap result, never from typing */}
        {text("pickupAddress", {
          readOnly: true,
          placeholder: t("pickupAddress.placeholder"),
          "aria-haspopup": "dialog",
          className: "cursor-pointer",
          onClick: () => setPickerOpen(true),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setPickerOpen(true);
            }
          },
        })}
        <AddressPickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          initial={
            pickupLat === undefined || pickupLng === undefined
              ? undefined
              : { address: pickupAddress, lat: pickupLat, lng: pickupLng }
          }
          onConfirm={({ address, lat, lng }) => {
            const opts = { shouldDirty: true, shouldValidate: true };
            form.setValue("pickupAddress", address.slice(0, 500), opts);
            form.setValue("pickupLat", lat, opts);
            form.setValue("pickupLng", lng, opts);
          }}
        />
        <div className="flex flex-col sm:flex-row sm:items-center">
          <Button
            type="submit"
            size="lg"
            className="sm:ml-auto"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting && (
              <Spinner data-icon="inline-start" />
            )}
            {submitLabel ?? (
              <>
                {t(shop ? "save" : "submit")}
                <ArrowRightIcon data-icon="inline-end" />
              </>
            )}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
