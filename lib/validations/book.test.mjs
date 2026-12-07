import assert from "node:assert/strict";
import { test } from "node:test";

import { createBookSchema } from "./book.ts";

const schema = createBookSchema((key) => key);
const valid = {
  title: " Dế Mèn ",
  author: "Tô Hoài",
  categoryId: "3",
  language: "VI",
  description: "",
  stock: "0",
  price: "100000",
  discountedPrice: "",
  images: [{ key: "books/1/a", url: "blob:a" }],
};
const errorAt = (values, path) =>
  schema.safeParse(values).error?.issues.find((i) => i.path[0] === path)
    ?.message;

test("parses numbers and an empty discount", () => {
  const out = schema.parse(valid);
  assert.equal(out.title, "Dế Mèn");
  assert.equal(out.categoryId, 3);
  assert.equal(out.price, 100000);
  assert.equal(out.discountedPrice, null);
});

test("rejects bad amounts", () => {
  assert.equal(errorAt({ ...valid, price: "0" }, "price"), "priceInvalid");
  assert.equal(errorAt({ ...valid, price: "1.5" }, "price"), "priceInvalid");
  assert.equal(errorAt({ ...valid, stock: "-1" }, "stock"), "stockInvalid");
});

test("a discount must be lower than the price", () => {
  assert.equal(
    errorAt({ ...valid, discountedPrice: "100000" }, "discountedPrice"),
    "discountTooHigh",
  );
  assert.equal(
    schema.parse({ ...valid, discountedPrice: "90000" }).discountedPrice,
    90000,
  );
});

test("needs 1 to 5 images and a category", () => {
  assert.equal(errorAt({ ...valid, images: [] }, "images"), "imagesRequired");
  assert.ok(errorAt({ ...valid, images: Array(6).fill(valid.images[0]) }, "images"));
  assert.equal(errorAt({ ...valid, categoryId: "" }, "categoryId"), "required");
});
