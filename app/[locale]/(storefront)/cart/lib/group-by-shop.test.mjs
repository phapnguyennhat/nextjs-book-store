import assert from "node:assert/strict";
import { test } from "node:test";

import { groupCartItemsByShop } from "./group-by-shop.ts";

function item(id, shopId, shopName) {
  return {
    id,
    bookId: id * 10,
    bookSlug: `book-${id}`,
    title: `Book ${id}`,
    author: "Author",
    coverUrl: null,
    price: 100000,
    discountedPrice: null,
    stock: 5,
    quantity: 1,
    selected: true,
    available: true,
    shopId,
    shopName,
    shopSlug: `shop-${shopId}`,
    shopLogoUrl: null,
    createdAt: "2026-12-10T00:00:00Z",
  };
}

test("groups cart items by shop in first-seen shop order", () => {
  const groups = groupCartItemsByShop([
    item(1, 10, "Alpha"),
    item(2, 20, "Beta"),
    item(3, 10, "Alpha"),
    item(4, null, "Missing"),
  ]);

  assert.equal(groups.length, 3);
  assert.equal(groups[0].shopName, "Alpha");
  assert.deepEqual(
    groups[0].items.map((i) => i.id),
    [1, 3],
  );
  assert.equal(groups[1].shopName, "Beta");
  assert.deepEqual(
    groups[1].items.map((i) => i.id),
    [2],
  );
  assert.deepEqual(
    groups[2].items.map((i) => i.id),
    [4],
  );
});
