import { api, type CursorPage } from "./client";

/** Mirrors CartItemResponse from the backend. */
export type CartItem = {
  id: number;
  bookId: number;
  bookSlug: string;
  title: string;
  author: string;
  coverUrl: string | null;
  price: number;
  discountedPrice: number | null;
  stock: number;
  quantity: number;
  selected: boolean;
  available: boolean;
  shopId: number | null;
  shopName: string;
  shopSlug: string;
  shopLogoUrl: string | null;
  createdAt: string;
};

/** Mirrors CartSummaryResponse from the backend. */
export type CartSummary = {
  itemCount: number;
  totalQuantity: number;
  selectedItemCount: number;
  selectedQuantity: number;
  selectedSubtotal: number;
  selectedSavings: number;
};

const BASE = "/api/cart";

export function getCartSummary(locale: string) {
  return api<CartSummary>(BASE, { locale });
}

export function listCartItems(
  cursor: string | null,
  size: number,
  locale: string,
) {
  const query = new URLSearchParams({ size: String(size) });
  if (cursor) query.set("cursor", cursor);
  return api<CursorPage<CartItem>>(`${BASE}/items?${query}`, { locale });
}

export function addToCart(bookId: number, quantity: number, locale: string) {
  return api<CartItem>(`${BASE}/items`, {
    method: "POST",
    body: { bookId, quantity },
    locale,
  });
}

export function updateCartItem(
  itemId: number,
  patch: { quantity?: number; selected?: boolean },
  locale: string,
) {
  return api<CartItem>(`${BASE}/items/${itemId}`, {
    method: "PATCH",
    body: patch,
    locale,
  });
}

export function updateCartSelection(
  selected: boolean,
  shopId: number | null,
  locale: string,
) {
  return api<CartSummary>(`${BASE}/selection`, {
    method: "PATCH",
    body: shopId === null ? { selected } : { selected, shopId },
    locale,
  });
}

export function removeCartItem(itemId: number, locale: string) {
  return api<void>(`${BASE}/items/${itemId}`, { method: "DELETE", locale });
}

export function removeSelectedCartItems(locale: string) {
  return api<void>(`${BASE}/selected`, { method: "DELETE", locale });
}
