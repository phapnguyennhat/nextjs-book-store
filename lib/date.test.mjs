import assert from "node:assert/strict";
import { test } from "node:test";

import { formatDate } from "./date.ts";

test("date-only values are not shifted by time zone", () => {
  assert.equal(formatDate("1990-01-02"), "02/01/1990");
});

test("timestamps show in local time", () => {
  const local = new Date(2026, 10, 5, 23, 30); // 5 Nov 2026, 23:30 local
  assert.equal(formatDate(local.toISOString()), "05/11/2026");
});
