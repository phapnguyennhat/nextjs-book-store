import { cacheLife } from "next/cache";

import type { StorefrontShopDetail } from "./shop";

// Server-side: there is no browser origin to proxy through, so call the backend directly (same URL as the rewrite).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

/**
 * A shop's public page data by its slug, or null when unknown, locked, or unapproved.
 * Shared by generateMetadata and the page header. Cached briefly so presigned logo URLs stay well within their 1h TTL.
 */
export async function getStorefrontShop(slug: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 1800 });

  const path = encodeURIComponent(slug);
  const res = await fetch(`${BACKEND_URL}/api/shops/${path}`, {
    headers: { Accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET /api/shops/${path}: HTTP ${res.status}`);
  return (await res.json()) as StorefrontShopDetail;
}
