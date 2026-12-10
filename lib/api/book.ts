import {
  api,
  putPresigned,
  type CursorPage,
  type Page,
  type UploadUrl,
} from "./client.ts"; // relative: the schema test loads this in plain node

export const BOOK_LANGUAGES = [
  "VI",
  "EN",
  "FR",
  "DE",
  "JA",
  "KO",
  "ZH",
  "OTHER",
] as const;
export type BookLanguage = (typeof BOOK_LANGUAGES)[number];

/** Mirrors BookRequest. Prices are whole VND; `description` is HTML the backend sanitizes. */
export type BookRequest = {
  title: string;
  author: string;
  categoryId: number;
  language: BookLanguage;
  description: string;
  stock: number;
  price: number;
  discountedPrice: number | null;
  /** 1–5 keys from uploadBookImage, the cover first. */
  imageKeys: string[];
};

/** Mirrors BookResponse. `imageUrls` are presigned for an hour, in `imageKeys` order. */
export type Book = BookRequest & {
  id: number;
  /** Set once from the title at create; title edits keep it. */
  slug: string;
  imageUrls: string[];
  hidden: boolean;
  /** Always 0 until the orders module exists. */
  orderCount: number;
  createdAt: string;
};

const BASE = "/api/my-shop/books";

/** The seller's books, newest first, hidden ones included. 403 shop.not-approved until KYC is approved. */
export function listMyBooks(page: number, size: number, locale: string) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  return api<Page<Book>>(`${BASE}?${query}`, { locale });
}

/** 400 book.image-invalid for keys not uploaded by this shop, book.category-invalid for an unknown category. */
export function createBook(body: BookRequest, locale: string) {
  return api<Book>(BASE, { method: "POST", body, locale });
}

export function updateBook(id: number, body: BookRequest, locale: string) {
  return api<Book>(`${BASE}/${id}`, { method: "PUT", body, locale });
}

/** Hidden books stay in the console but leave the storefront. */
export function setBookHidden(id: number, hidden: boolean, locale: string) {
  return api<Book>(`${BASE}/${id}/visibility`, {
    method: "PUT",
    body: { hidden },
    locale,
  });
}

/** Soft delete: gone from the console and the storefront, the row stays for past orders. */
export function deleteBook(id: number, locale: string) {
  return api<void>(`${BASE}/${id}`, { method: "DELETE", locale });
}

/** Uploads straight to S3 and returns the key to put in imageKeys. JPEG, PNG or WebP, at most 5 MB. */
export async function uploadBookImage(file: File, locale: string) {
  const slot = await api<UploadUrl>(`${BASE}/upload-urls`, {
    method: "POST",
    body: { contentType: file.type, size: file.size },
    locale,
  });
  await putPresigned(slot, file);
  return slot.key;
}

export type Shelf = "NEW" | "DEALS" | "SUGGESTED";

/** Mirrors StorefrontBookResponse. `price` is the list price; the buyer pays `discountedPrice` when set. */
export type StorefrontBook = {
  id: number;
  /** The book's page is /books/{shopSlug}/{slug}. */
  slug: string;
  shopSlug: string;
  title: string;
  author: string;
  price: number;
  discountedPrice: number | null;
  /** Presigned for an hour. */
  coverUrl: string;
  shopName: string;
};

/** Mirrors BookDetailResponse: a book's storefront page. `description` is sanitized HTML. */
export type BookDetail = {
  id: number;
  slug: string;
  title: string;
  author: string;
  description: string;
  language: BookLanguage;
  price: number;
  discountedPrice: number | null;
  stock: number;
  /** Presigned for an hour, the cover first. */
  imageUrls: string[];
  shop: { name: string; slug: string; logoUrl: string | null };
};

export const SHOP_BOOK_SORTS = [
  "newest",
  "price-asc",
  "price-desc",
  "title-asc",
] as const;
export type ShopBookSort = (typeof SHOP_BOOK_SORTS)[number];

const SHOP_SORT_PARAMS: Record<ShopBookSort, string> = {
  newest: "createdAt,desc",
  "price-asc": "price,asc",
  "price-desc": "price,desc",
  "title-asc": "title,asc",
};

/**
 * Public, no sign-in needed: offset pages of one storefront shop's visible books, optionally filtered by categoryId.
 */
export function listShopBooks(
  shopSlug: string,
  {
    categoryId,
    sort,
    page,
    size,
  }: {
    categoryId: number | null;
    sort: ShopBookSort;
    page: number;
    size: number;
  },
  locale: string,
) {
  const query = new URLSearchParams({
    page: String(page),
    size: String(size),
    sort: SHOP_SORT_PARAMS[sort],
  });
  if (categoryId !== null) query.set("categoryId", String(categoryId));
  return api<Page<StorefrontBook>>(
    `/api/shops/${encodeURIComponent(shopSlug)}/books?${query}`,
    { locale },
  );
}

/**
 * Public, no sign-in needed: one slice of a shelf (visible books of approved shops), for infinite scroll. Start with
 * `cursor` null. DEALS is discounted only; SUGGESTED is a shuffle that holds still while you follow its cursors.
 */
export function listBookFeed(
  shelf: Shelf,
  cursor: string | null,
  size: number,
  locale: string,
) {
  const query = new URLSearchParams({ shelf, size: String(size) });
  if (cursor) query.set("cursor", cursor);
  return api<CursorPage<StorefrontBook>>(`/api/feed/books?${query}`, {
    locale,
  });
}
