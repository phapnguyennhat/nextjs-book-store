import {
  api,
  putPresigned,
  type CursorPage,
  type UploadUrl,
} from "@/lib/api/client";
import type { PublicCategory } from "@/lib/api/category";

export type KycStatus =
  "NOT_SUBMITTED" | "DRAFT" | "PENDING" | "APPROVED" | "REJECTED";
export type SellerType = "INDIVIDUAL" | "HOUSEHOLD_BUSINESS" | "COMPANY";
export type DocumentType =
  "ID_FRONT" | "ID_BACK" | "SELFIE" | "BUSINESS_LICENSE";

/** Mirrors the backend's ShopRequest record. */
export type ShopRequest = {
  name: string;
  slug: string;
  description?: string;
  phone: string;
  email: string;
  pickupAddress: string;
  /** Where the shop ships from, picked on the map. */
  pickupLat: number;
  pickupLng: number;
};

/** Mirrors MyShopResponse: the owner's view, with the KYC state that decides what the seller does next. */
export type MyShop = Required<
  Omit<ShopRequest, "description" | "pickupLat" | "pickupLng">
> & {
  /** Null on shops created before the map picker: they pick a location when next saving. */
  pickupLat: number | null;
  pickupLng: number | null;
  id: number;
  description: string | null;
  /** Presigned for an hour; null until a logo is set. */
  logoUrl: string | null;
  kycStatus: KycStatus;
  rejectionReason: string | null;
};

type BusinessInfo = {
  businessName?: string;
  registrationNumber?: string;
  registrationDate?: string; // yyyy-MM-dd
  taxCode?: string;
  registeredAddress?: string;
  licenseKey?: string;
};
type BankAccount = {
  bankCode?: string;
  accountNumber?: string;
  accountHolder?: string;
};

/** Mirrors KycRequest: a draft, so every field may be missing. Dates are yyyy-MM-dd. */
export type KycRequest = {
  sellerType?: SellerType;
  legalName?: string;
  idNumber?: string;
  idIssueDate?: string;
  idIssuePlace?: string;
  dateOfBirth?: string;
  permanentAddress?: string;
  idFrontKey?: string;
  idBackKey?: string;
  selfieKey?: string;
  business?: BusinessInfo;
  bank?: BankAccount;
};

/** Mirrors KycResponse. `documents` are presigned GET URLs that expire in a few minutes. */
export type Kyc = { [K in keyof KycRequest]-?: KycRequest[K] | null } & {
  shopId: number;
  status: KycStatus;
  documents: Partial<Record<DocumentType, string>>;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
};

/** Mirrors StorefrontShopResponse. `logoUrl` is presigned for an hour; `verifiedAt` is when KYC was approved. */
export type StorefrontShop = {
  id: number;
  name: string;
  slug: string;
  logoUrl: string | null;
  verifiedAt: string | null;
};

/** Mirrors ShopResponse: a storefront shop's public page details. */
export type StorefrontShopDetail = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  phone: string;
  email: string;
  logoUrl: string | null;
  verifiedAt: string | null;
};

/** Public, no sign-in needed: categories in which this shop currently has visible books, in display order. */
export function listShopCategories(slug: string, locale: string) {
  return api<PublicCategory[]>(
    `/api/shops/${encodeURIComponent(slug)}/categories`,
    { locale },
  );
}

/** Public, no sign-in needed: one slice of the approved, unlocked shops (most recently verified first). Start with `cursor` null. */
export function listShopFeed(
  cursor: string | null,
  size: number,
  locale: string,
) {
  const query = new URLSearchParams({ size: String(size) });
  if (cursor) query.set("cursor", cursor);
  return api<CursorPage<StorefrontShop>>(`/api/feed/shops?${query}`, {
    locale,
  });
}

/** 404 with code shop.not-found when the user has no shop yet. */
export function myShop(locale: string) {
  return api<MyShop>("/api/my-shop", { locale });
}

export function createShop(body: ShopRequest, locale: string) {
  return api<MyShop>("/api/my-shop", { method: "POST", body, locale });
}

/** Allowed in any KYC state: store details aren't part of the verified data. */
export function updateShop(body: ShopRequest, locale: string) {
  return api<MyShop>("/api/my-shop", { method: "PUT", body, locale });
}

/** Uploads straight to S3, then makes it the logo (the old one is deleted). JPEG, PNG or WebP, at most 5 MB. */
export async function uploadLogo(file: File, locale: string) {
  const slot = await api<UploadUrl>("/api/my-shop/logo/upload-url", {
    method: "POST",
    body: { contentType: file.type, size: file.size },
    locale,
  });
  await putPresigned(slot, file);
  return api<MyShop>("/api/my-shop/logo", {
    method: "PUT",
    body: { key: slot.key },
    locale,
  });
}

/** 404 with code kyc.not-found until the first draft is saved. */
export function getKyc(locale: string) {
  return api<Kyc>("/api/my-shop/kyc", { locale });
}

/** Replaces the whole draft: send every field, documents included, or they are dropped. */
export function saveKyc(body: KycRequest, locale: string) {
  return api<Kyc>("/api/my-shop/kyc", { method: "PUT", body, locale });
}

/** DRAFT -> PENDING; 400 lists missing fields, kyc.account-holder-mismatch if the payout holder isn't the seller. */
export function submitKyc(locale: string) {
  return api<Kyc>("/api/my-shop/kyc/submission", { method: "POST", locale });
}

/** Uploads straight to S3 through a presigned URL and returns the key to put in the KYC draft. */
export async function uploadDocument(
  type: DocumentType,
  file: File,
  locale: string,
) {
  const slot = await api<UploadUrl>("/api/my-shop/kyc/upload-urls", {
    method: "POST",
    body: { type, contentType: file.type, size: file.size },
    locale,
  });
  await putPresigned(slot, file);
  return slot.key;
}

/** Mirrors BankResponse (VietQR reference data). `code` is what KYC's bank.bankCode holds. */
export type Bank = {
  code: string;
  bin: string;
  name: string;
  shortName: string;
  logo: string;
  swiftCode: string | null;
  transferSupported: boolean;
  lookupSupported: boolean;
};

/** Public, ~80 rows, sorted by short name. */
export function listBanks(locale: string) {
  return api<Bank[]>("/api/banks", { locale });
}
