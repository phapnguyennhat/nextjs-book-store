"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { parseISO } from "date-fns";
import { CalendarIcon, CircleAlertIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";

import { DobCalendar } from "@/components/site/dob-calendar";
import { useSession } from "@/hooks/use-session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { updateProfile, type User } from "@/lib/api/auth";
import { applyApiError } from "@/lib/api/form-errors";
import { cn } from "@/lib/utils";
import {
  createProfileSchema,
  SEX_VALUES,
  type ProfileValues,
} from "@/lib/validations/auth";

const toValues = (user: User): ProfileValues => ({
  fullName: user.fullName,
  dateOfBirth: parseISO(user.dateOfBirth), // local midnight; new Date("yyyy-MM-dd") would be UTC
  sex: user.sex.toLowerCase() as ProfileValues["sex"],
});

/** Name, date of birth and sex; the email is shown but can't be changed. */
export function ProfileDetailsForm({ account }: { account: User }) {
  const t = useTranslations("Profile.details");
  const ts = useTranslations("SignUp"); // same field labels as sign-up
  const tv = useTranslations("Validation");
  const te = useTranslations("Errors");
  const format = useFormatter();
  const locale = useLocale();
  const { setUser } = useSession();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [dobOpen, setDobOpen] = React.useState(false);
  const schema = React.useMemo(() => createProfileSchema(tv), [tv]);
  const form = useForm<ProfileValues>({
    resolver: zodResolver(schema),
    defaultValues: toValues(account),
  });

  async function onSubmit(values: ProfileValues) {
    setFormError(null);
    try {
      const updated = await updateProfile(values, locale);
      setUser(updated); // the header shows the new name at once
      form.reset(toValues(updated));
      toast.success(t("saved"));
    } catch (error) {
      setFormError(
        applyApiError(
          error,
          form.setError,
          ["fullName", "dateOfBirth", "sex"],
          { network: te("network"), unexpected: te("unexpected") },
        ),
      );
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        {formError && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertTitle>{t("errorTitle")}</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <Field>
          <FieldLabel htmlFor="profile-email">{t("email")}</FieldLabel>
          <Input
            id="profile-email"
            type="email"
            value={account.email}
            readOnly
            aria-describedby="profile-email-hint"
            className="text-muted-foreground"
          />
          <FieldDescription id="profile-email-hint">
            {t("emailHint")}
          </FieldDescription>
        </Field>

        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-name">{ts("fullName")}</FieldLabel>
              <Input
                {...field}
                id="profile-name"
                autoComplete="name"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="dateOfBirth"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-dob">{ts("dateOfBirth")}</FieldLabel>
              <Popover open={dobOpen} onOpenChange={setDobOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id="profile-dob"
                      variant="outline"
                      aria-invalid={fieldState.invalid}
                      className="w-full justify-between bg-transparent font-normal"
                    />
                  }
                >
                  {format.dateTime(field.value, {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                  <CalendarIcon data-icon="inline-end" />
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <DobCalendar
                    value={field.value}
                    onSelect={(date) => {
                      if (date) field.onChange(date); // the field is required: ignore deselecting
                      field.onBlur();
                      setDobOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="sex"
          control={form.control}
          render={({ field, fieldState }) => (
            <FieldSet data-invalid={fieldState.invalid}>
              <FieldLegend
                variant="label"
                className={cn(fieldState.invalid && "text-destructive")}
              >
                {ts("sex")}
              </FieldLegend>
              <RadioGroup
                name={field.name}
                value={field.value}
                onValueChange={(value) => field.onChange(value)}
                aria-invalid={fieldState.invalid}
                className="grid-cols-3"
              >
                {SEX_VALUES.map((value) => (
                  <FieldLabel key={value} htmlFor={`profile-sex-${value}`}>
                    <Field orientation="horizontal">
                      <RadioGroupItem
                        value={value}
                        id={`profile-sex-${value}`}
                      />
                      <FieldTitle>{ts(`sexOptions.${value}`)}</FieldTitle>
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </FieldSet>
          )}
        />

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting || !form.formState.isDirty}
          >
            {form.formState.isSubmitting && (
              <Spinner data-icon="inline-start" />
            )}
            {t("submit")}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
