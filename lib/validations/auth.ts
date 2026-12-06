import { z } from "zod";

import type messages from "@/messages/vi.json";

export const MIN_AGE = 13;

export type ValidationKey = keyof (typeof messages)["Validation"];
/** Translator for the "Validation" namespace, e.g. useTranslations("Validation"). */
export type ValidationT = (
  key: ValidationKey,
  values?: Record<string, string | number>,
) => string;

/** True when someone born on `dob` has turned `years` by `today`. */
export function isAtLeastAge(dob: Date, years: number, today = new Date()) {
  const threshold = new Date(
    dob.getFullYear() + years,
    dob.getMonth(),
    dob.getDate(),
  );
  return threshold <= today;
}

export const emailSchema = (t: ValidationT) =>
  z
    .string()
    .trim()
    .min(1, { error: t("emailRequired"), abort: true })
    .pipe(z.email(t("emailInvalid")));

export const newPasswordSchema = (t: ValidationT) =>
  z
    .string()
    .min(8, t("passwordMin"))
    .max(128, t("passwordMax")) // matches the backend SignupRequest/ResetPasswordRequest limit
    .regex(/[A-Za-z]/, t("passwordLetter"))
    .regex(/\d/, t("passwordDigit"));

export const createSignInSchema = (t: ValidationT) =>
  z.object({
    email: emailSchema(t),
    password: z.string().min(1, t("passwordRequired")),
  });

export const SEX_VALUES = ["male", "female", "other"] as const;

const fullNameSchema = (t: ValidationT) =>
  z
    .string()
    .trim()
    .min(1, { error: t("fullNameRequired"), abort: true })
    .min(2, t("fullNameMin"))
    .max(100, t("fullNameMax"));

const dateOfBirthSchema = (t: ValidationT) =>
  z
    .date({ error: t("dateOfBirthRequired") })
    .refine((d) => d <= new Date(), t("dateOfBirthFuture"))
    .refine((d) => isAtLeastAge(d, MIN_AGE), t("minAge", { minAge: MIN_AGE }));

const sexSchema = (t: ValidationT) =>
  z.enum(SEX_VALUES, { error: t("sexRequired") });

export const createSignUpSchema = (t: ValidationT) =>
  z
    .object({
      fullName: fullNameSchema(t),
      email: emailSchema(t),
      password: newPasswordSchema(t),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
      dateOfBirth: dateOfBirthSchema(t),
      sex: sexSchema(t),
      acceptTerms: z.boolean().refine((v) => v, t("termsRequired")),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: t("passwordMismatch"),
      path: ["confirmPassword"],
    });

export const createResetPasswordSchema = (t: ValidationT) =>
  z
    .object({
      password: newPasswordSchema(t),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
    })
    .refine((v) => v.password === v.confirmPassword, {
      message: t("passwordMismatch"),
      path: ["confirmPassword"],
    });

export const createProfileSchema = (t: ValidationT) =>
  z.object({
    fullName: fullNameSchema(t),
    dateOfBirth: dateOfBirthSchema(t),
    sex: sexSchema(t),
  });

export const createChangePasswordSchema = (t: ValidationT) =>
  z
    .object({
      currentPassword: z.string().min(1, t("passwordRequired")),
      newPassword: newPasswordSchema(t),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
    })
    .refine((v) => v.newPassword === v.confirmPassword, {
      message: t("passwordMismatch"),
      path: ["confirmPassword"],
    });

export const createDeleteAccountSchema = (t: ValidationT) =>
  z.object({ password: z.string().min(1, t("passwordRequired")) });

export type SignInValues = z.infer<ReturnType<typeof createSignInSchema>>;
export type SignUpInput = z.input<ReturnType<typeof createSignUpSchema>>;
export type SignUpValues = z.output<ReturnType<typeof createSignUpSchema>>;
export type ResetPasswordValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;
export type ProfileValues = z.infer<ReturnType<typeof createProfileSchema>>;
export type ChangePasswordValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;
export type DeleteAccountValues = z.infer<
  ReturnType<typeof createDeleteAccountSchema>
>;
