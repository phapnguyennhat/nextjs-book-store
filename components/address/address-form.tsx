"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAddressMutations } from "@/hooks/use-addresses";
import { useSession } from "@/hooks/use-session";
import type { Address } from "@/lib/api/address";
import { applyApiError } from "@/lib/api/form-errors";
import {
  createAddressSchema,
  toAddressRequest,
  toAddressValues,
  type AddressValues,
} from "@/lib/validations/address";

import { LocationPicker } from "./location-picker";

/** Create (no `address`) or edit one saved address: where on the map, who receives it, how to reach them. */
export function AddressForm({
  address,
  onSaved,
}: {
  address?: Address;
  onSaved: (saved: Address) => void;
}) {
  const t = useTranslations("Address.form");
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const { user } = useSession();
  const { save } = useAddressMutations();
  const [formError, setFormError] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createAddressSchema(tv), [tv]);
  const form = useForm<AddressValues>({
    resolver: zodResolver(schema),
    defaultValues: toAddressValues(address, user?.fullName ?? ""),
  });

  async function onSubmit(values: AddressValues) {
    setFormError(null);
    try {
      const saved = await save.mutateAsync({
        id: address?.id,
        body: toAddressRequest(values),
      });
      toast.success(t(address ? "updated" : "added"));
      onSaved(saved);
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          ["recipientName", "phone", "detail"],
          { network: te("network"), unexpected: te("unexpected") },
        ),
      );
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} lang={locale}>
      <FieldGroup>
        {formError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <Controller
          name="location"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("location")}</FieldLabel>
              <LocationPicker value={field.value} onChange={field.onChange} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="detail"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="address-detail">{t("detail")}</FieldLabel>
              <Input
                {...field}
                id="address-detail"
                placeholder={t("detailPlaceholder")}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="recipientName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address-name">{t("recipient")}</FieldLabel>
                <Input
                  {...field}
                  id="address-name"
                  autoComplete="name"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="address-phone">{t("phone")}</FieldLabel>
                <Input
                  {...field}
                  id="address-phone"
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        {/* an address that is already the default can only lose it by another one taking over */}
        {!address?.isDefault && (
          <Controller
            name="makeDefault"
            control={form.control}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-3 text-sm select-none">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                />
                {t("makeDefault")}
              </label>
            )}
          />
        )}

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting && <Spinner data-icon="inline-start" />}
          {t(address ? "save" : "add")}
        </Button>
      </FieldGroup>
    </form>
  );
}
