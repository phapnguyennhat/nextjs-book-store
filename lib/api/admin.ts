import { api } from "@/lib/api/client";
import type { Kyc, KycStatus, SellerType } from "@/lib/api/shop";

/** The statuses an admin sees: submitted at least once (drafts stay private to the seller). */
export type ReviewedStatus = Extract<
  KycStatus,
  "PENDING" | "APPROVED" | "REJECTED"
>;
export const REVIEWED_STATUSES: ReviewedStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

/** Mirrors the backend's KycSummary: one admin list row. */
export type ShopRow = {
  shopId: number;
  shopName: string;
  email: string;
  phone: string;
  createdAt: string;
  locked: boolean;
  /** Books the shop has listed. */
  bookCount: number;
  sellerType: SellerType;
  legalName: string;
  status: ReviewedStatus;
  submittedAt: string;
};

/** Spring's PagedModel. `number` is zero-based. */
export type Page<T> = {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
};

/** The table's status filter: one KYC status, or locked shops (whatever their status). Also the summary cards. */
export type ShopFilter = ReviewedStatus | "LOCKED";
export const SHOP_FILTERS: ShopFilter[] = [...REVIEWED_STATUSES, "LOCKED"];

/** Columns the backend sorts by; anything else it ignores. "status" sorts in workflow order, not A–Z. */
export const SHOP_SORT_KEYS = [
  "name",
  "status",
  "email",
  "books",
  "createdAt",
] as const;
export type ShopSortKey = (typeof SHOP_SORT_KEYS)[number];
export type ShopSort = { key: ShopSortKey; dir: "asc" | "desc" };

/**
 * No filter = every submitted shop. `q` matches name, email or phone ("contains", any case; at most 100
 * characters). No sort = oldest submission first.
 */
export function listShops(
  filter: ShopFilter | null,
  q: string,
  sort: ShopSort | null,
  page: number,
  size: number,
  locale: string,
) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (filter === "LOCKED") query.set("locked", "true");
  else if (filter) query.set("status", filter);
  if (q) query.set("q", q);
  if (sort) query.set("sort", `${sort.key},${sort.dir}`);
  return api<Page<ShopRow>>(`/api/admin/kyc?${query}`, { locale });
}

export function shopCounts(locale: string) {
  return api<Record<ShopFilter, number>>("/api/admin/kyc/counts", {
    locale,
  });
}

export function shopKyc(shopId: number, locale: string) {
  return api<Kyc>(`/api/admin/kyc/${shopId}`, { locale });
}

/** Only for PENDING KYCs (409 kyc.not-pending otherwise). A rejection needs a reason the seller will see. */
export function reviewShop(
  shopId: number,
  decision: "APPROVED" | "REJECTED",
  reason: string | undefined,
  locale: string,
) {
  return api<Kyc>(`/api/admin/kyc/${shopId}/review`, {
    method: "POST",
    body: { decision, reason },
    locale,
  });
}

/** Locked shops vanish from the storefront. Both calls are idempotent. */
export function setShopLocked(shopId: number, locked: boolean, locale: string) {
  return api<void>(`/api/admin/shops/${shopId}/${locked ? "lock" : "unlock"}`, {
    method: "POST",
    locale,
  });
}
