// Run: node --test lib/api/book.test.mjs
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { listShopBooks } from "./book.ts";

const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));

test("listShopBooks encodes shop slug, offset page, optional categoryId and sort param", async () => {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(url);
    return new Response(
      JSON.stringify({
        content: [],
        page: { size: 24, number: 0, totalElements: 0, totalPages: 0 },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  await listShopBooks(
    "nha-sach-hoa-sen",
    { categoryId: null, sort: "newest", page: 0, size: 24 },
    "vi",
  );
  await listShopBooks(
    "nha-sach-hoa-sen",
    { categoryId: 5, sort: "price-asc", page: 2, size: 24 },
    "en",
  );
  await listShopBooks(
    "nha-sach-hoa-sen",
    { categoryId: 3, sort: "title-asc", page: 1, size: 12 },
    "en",
  );

  assert.deepEqual(urls, [
    "/api/shops/nha-sach-hoa-sen/books?page=0&size=24&sort=createdAt%2Cdesc",
    "/api/shops/nha-sach-hoa-sen/books?page=2&size=24&sort=price%2Casc&categoryId=5",
    "/api/shops/nha-sach-hoa-sen/books?page=1&size=12&sort=title%2Casc&categoryId=3",
  ]);
});
