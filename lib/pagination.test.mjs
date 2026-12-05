import assert from "node:assert/strict";
import { test } from "node:test";

import { pageItems } from "./pagination.ts";

test("few pages: all of them", () => {
  assert.deepEqual(pageItems(1, 1), [1]);
  assert.deepEqual(pageItems(2, 3), [1, 2, 3]);
  assert.deepEqual(pageItems(1, 4), [1, 2, 3, 4]); // a gap of one page shows the page, not "…"
  assert.deepEqual(pageItems(3, 5), [1, 2, 3, 4, 5]);
});

test("many pages: ends, current and neighbours", () => {
  assert.deepEqual(pageItems(1, 5), [1, 2, "…", 5]);
  assert.deepEqual(pageItems(1, 10), [1, 2, "…", 10]);
  assert.deepEqual(pageItems(5, 10), [1, "…", 4, 5, 6, "…", 10]);
  assert.deepEqual(pageItems(10, 10), [1, "…", 9, 10]);
});
