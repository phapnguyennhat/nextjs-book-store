import { z } from "zod";

import type { Address, AddressRequest } from "../api/address.ts";
import type { ValidationT } from "./auth.ts";

// Limits mirror the backend's AddressRequest record.

const text = (t: ValidationT, max: number) =>
  z
    .string()
    .trim()
    .min(1, { error: t("required"), abort: true })
    .max(max, t("tooLong", { max }));

export const createAddressSchema = (t: ValidationT) =>
  z.object({
    recipientName: text(t, 100),
    phone: z
      .string()
      .trim()
      .min(1, { error: t("required"), abort: true })
      .regex(/^\+?\d{9,15}$/, t("phoneFormat")),
    detail: z.string().trim().max(200, t("tooLong", { max: 200 })),
    makeDefault: z.boolean(),
    /** What the map search or a click on the map produced; required, so the user has to pick a place. */
    location: z.object(
      { address: z.string().min(1), lat: z.number(), lng: z.number() },
      { error: t("locationRequired") },
    ),
  });

export type AddressValues = z.output<ReturnType<typeof createAddressSchema>>;
export type AddressLocation = AddressValues["location"];

export const toAddressValues = (
  address: Address | undefined,
  fullName: string,
): Partial<AddressValues> => ({
  recipientName: address?.recipientName ?? fullName,
  phone: address?.phone ?? "",
  detail: address?.detail ?? "",
  makeDefault: address?.isDefault ?? false,
  location: address && {
    address: address.address,
    lat: address.lat,
    lng: address.lng,
  },
});

export function toAddressRequest(v: AddressValues): AddressRequest {
  return {
    recipientName: v.recipientName,
    phone: v.phone,
    address: v.location.address,
    detail: v.detail || null,
    lat: v.location.lat,
    lng: v.location.lng,
    makeDefault: v.makeDefault,
  };
}
