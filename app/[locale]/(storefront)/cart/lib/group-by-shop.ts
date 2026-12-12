import type { CartItem } from "@/lib/api/cart";

export type CartShopGroup = {
  key: string;
  shopId: number | null;
  shopName: string;
  shopSlug: string;
  shopLogoUrl: string | null;
  items: CartItem[];
};

/** Groups cart items by bookstore, preserving the order shops first appear. */
export function groupCartItemsByShop(items: CartItem[]): CartShopGroup[] {
  const groups = new Map<string, CartShopGroup>();
  for (const item of items) {
    const key = item.shopId === null ? `missing-${item.id}` : String(item.shopId);
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(key, {
        key,
        shopId: item.shopId,
        shopName: item.shopName,
        shopSlug: item.shopSlug,
        shopLogoUrl: item.shopLogoUrl,
        items: [item],
      });
    }
  }
  return Array.from(groups.values());
}
