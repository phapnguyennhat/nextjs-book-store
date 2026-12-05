import assert from "node:assert/strict";
import { test } from "node:test";

import { nextSort } from "./next-sort.ts";

test("cycles asc → desc → default on the same column", () => {
  const asc = nextSort(null, "name");
  assert.deepEqual(asc, { key: "name", dir: "asc" });
  const desc = nextSort(asc, "name");
  assert.deepEqual(desc, { key: "name", dir: "desc" });
  assert.equal(nextSort(desc, "name"), null);
});

test("another column starts ascending", () => {
  assert.deepEqual(nextSort({ key: "name", dir: "desc" }, "email"), {
    key: "email",
    dir: "asc",
  });
});
