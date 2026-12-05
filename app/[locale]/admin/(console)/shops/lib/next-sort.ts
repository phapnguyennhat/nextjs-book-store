import type { ShopSort, ShopSortKey } from "@/lib/api/admin";

/** One click on a column header: ascending → descending → back to the default order (null). */
export function nextSort(
  current: ShopSort | null,
  key: ShopSortKey,
): ShopSort | null {
  if (current?.key !== key) return { key, dir: "asc" };
  return current.dir === "asc" ? { key, dir: "desc" } : null;
}
