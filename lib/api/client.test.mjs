// Run: node --test lib/api/client.test.mjs
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { api, ApiError, NetworkError } from "./client.ts";

const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));

const respond = (status, body, type = "application/problem+json") =>
  new Response(body, { status, headers: body ? { "Content-Type": type } : {} });

test("a bare 401 (no body) is an ApiError with that status, not a network error", async () => {
  globalThis.fetch = async () => respond(401, null);
  const err = await api("/api/auth/login", {
    method: "POST",
    locale: "vi",
  }).catch((e) => e);
  assert.ok(err instanceof ApiError);
  assert.equal(err.status, 401);
});

test("a problem detail keeps its code and translated detail", async () => {
  globalThis.fetch = async () =>
    respond(
      429,
      JSON.stringify({
        status: 429,
        code: "auth.verify-resend-too-soon",
        detail: "wait",
      }),
    );
  const err = await api("/api/auth/login", {
    method: "POST",
    locale: "vi",
  }).catch((e) => e);
  assert.equal(err.code, "auth.verify-resend-too-soon");
  assert.equal(err.problem.detail, "wait");
});

test("a 5xx HTML page or a failed fetch is a network error", async () => {
  globalThis.fetch = async () =>
    respond(500, "<html>Internal Server Error</html>", "text/html");
  assert.ok(
    (await api("/api/x", { locale: "vi" }).catch((e) => e)) instanceof
      NetworkError,
  );
  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch");
  };
  assert.ok(
    (await api("/api/x", { locale: "vi" }).catch((e) => e)) instanceof
      NetworkError,
  );
});

test("401 on a protected endpoint refreshes once, then replays the request", async () => {
  const calls = [];
  globalThis.fetch = async (path) => {
    calls.push(path);
    if (path === "/api/auth/refresh")
      return respond(200, "{}", "application/json");
    return calls.filter((p) => p === "/api/auth/me").length === 1
      ? respond(401, null)
      : respond(200, '{"id":1}', "application/json");
  };
  assert.deepEqual(await api("/api/auth/me", { locale: "vi" }), { id: 1 });
  assert.deepEqual(calls, [
    "/api/auth/me",
    "/api/auth/refresh",
    "/api/auth/me",
  ]);
});

test("concurrent 401s share one refresh: refresh tokens are single-use, a second refresh would sign the user out", async () => {
  let refreshes = 0;
  let fresh = false;
  globalThis.fetch = async (path) => {
    if (path === "/api/auth/refresh") {
      refreshes++;
      await new Promise((r) => setTimeout(r, 10));
      if (refreshes > 1) return respond(401, null); // the backend already deleted this refresh token
      fresh = true;
      return respond(204, null);
    }
    return fresh
      ? respond(200, JSON.stringify({ id: 1 }), "application/json")
      : respond(401, null);
  };
  const [a, b] = await Promise.all([
    api("/api/auth/me", { locale: "vi" }),
    api("/api/auth/me", { locale: "en" }),
  ]);
  assert.equal(refreshes, 1);
  assert.deepEqual([a, b], [{ id: 1 }, { id: 1 }]);
});
