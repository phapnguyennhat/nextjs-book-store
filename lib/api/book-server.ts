import { cacheLife } from "next/cache";

import type { BookDetail } from "./book";

// Server-side: there is no browser origin to proxy through, so call the backend directly (same URL as the rewrite).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

/**
 * A book's page data by its URL, or null when it isn't on the storefront (hidden, deleted, unknown).
 * Shared by generateMetadata and the page sections. Cached briefly: the image links are presigned for an hour, so a
 * cached copy must expire well before them, and price/stock edits show within minutes.
 */
export async function getStorefrontBook(shopSlug: string, slug: string) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 1800 });

  const path = `${encodeURIComponent(shopSlug)}/${encodeURIComponent(slug)}`;
  const res = await fetch(`${BACKEND_URL}/api/books/${path}`, {
    headers: { Accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET /api/books/${path}: HTTP ${res.status}`);
  return (await res.json()) as BookDetail;
}
