import { api, putPresigned, type UploadUrl } from "@/lib/api/client";

/** Mirrors CategoryResponse. `imageUrl` is a presigned GET valid for an hour; null only for the fallback. */
export type Category = {
  id: number;
  nameEn: string;
  nameVi: string;
  imageKey: string | null;
  imageUrl: string | null;
  /** "Other": receives the books of deleted categories, so it can't be deleted itself. */
  fallback: boolean;
};

export type CategoryRequest = {
  nameEn: string;
  nameVi: string;
  imageKey: string;
};

const BASE = "/api/admin/categories";

/** In the admin-chosen order; the storefront shows the same order. */
export function listCategories(locale: string) {
  return api<Category[]>(BASE, { locale });
}

/** 409 category.name-taken when either name matches another category's, ignoring case. */
export function createCategory(body: CategoryRequest, locale: string) {
  return api<Category>(BASE, { method: "POST", body, locale });
}

export function updateCategory(
  id: number,
  body: CategoryRequest,
  locale: string,
) {
  return api<Category>(`${BASE}/${id}`, { method: "PUT", body, locale });
}

/** Every id in the new order. 409 category.order-stale when the list no longer matches (added/deleted meanwhile). */
export function reorderCategories(ids: number[], locale: string) {
  return api<Category[]>(`${BASE}/order`, {
    method: "PUT",
    body: { ids },
    locale,
  });
}

/** Its books move to the fallback category. 409 category.fallback for the fallback itself. */
export function deleteCategory(id: number, locale: string) {
  return api<void>(`${BASE}/${id}`, { method: "DELETE", locale });
}

/** Uploads straight to S3 and returns the key to send as imageKey. JPEG, PNG or WebP, at most 5 MB. */
export async function uploadCategoryImage(file: File, locale: string) {
  const slot = await api<UploadUrl>(`${BASE}/upload-urls`, {
    method: "POST",
    body: { contentType: file.type, size: file.size },
    locale,
  });
  await putPresigned(slot, file);
  return slot.key;
}

/** Mirrors PublicCategoryResponse: the storefront's view, in the admin-chosen order. `imageUrl` is null until an admin adds one. */
export type PublicCategory = Pick<
  Category,
  "id" | "nameEn" | "nameVi" | "imageUrl"
>;

/** Public, no sign-in needed. Image links are presigned for an hour. */
export function listPublicCategories(locale: string) {
  return api<PublicCategory[]>("/api/categories", { locale });
}
