/**
 * Browser-side client for the Spring Boot API, reached through the Next.js /api rewrite (same origin).
 * Auth is cookie-based: the backend sets httpOnly access/refresh cookies, so this code never sees a token.
 */

/** RFC 9457 problem detail, as returned by the backend's ApiExceptionHandler. */
export type ProblemDetail = {
  status: number;
  title?: string;
  /** Translated for people, in the request's Accept-Language. */
  detail?: string;
  /** Stable code to branch on, e.g. "validation", "auth.invalid-credentials". */
  code?: string;
  /** Per-field messages when code === "validation". */
  errors?: Record<string, string>;
};

export class ApiError extends Error {
  readonly problem: ProblemDetail;
  constructor(problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `HTTP ${problem.status}`);
    this.problem = problem;
  }
  get status() {
    return this.problem.status;
  }
  get code() {
    return this.problem.code;
  }
}

/** The request never got an HTTP response (offline, backend down, proxy error page). */
export class NetworkError extends Error {}

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Locale for the backend's translated error messages. */
  locale: string;
  /** Internal: set on the retry after a token refresh, so it happens at most once. */
  retried?: boolean;
};

// These endpoints answer 401 for bad credentials, not an expired session, so never refresh-and-retry them.
const NO_REFRESH = [
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/auth/verify-email",
  "/api/auth/resend-verification",
];

// Refresh tokens are single-use: requests that hit 401 together must share one refresh, or the
// losers replay an already-spent token, get 401 and look signed out (e.g. right after a language switch).
let refreshing: Promise<boolean> | null = null;
function refreshSession() {
  refreshing ??= fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "same-origin",
  })
    .then(
      (r) => r.ok,
      () => false,
    )
    .finally(() => (refreshing = null));
  return refreshing;
}

export async function api<T>(
  path: string,
  { method = "GET", body, locale, retried }: ApiOptions,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new NetworkError();
  }

  // Access cookie lives 15 minutes: on 401, rotate it with the refresh cookie once and replay the request.
  if (res.status === 401 && !retried && !NO_REFRESH.includes(path)) {
    if (await refreshSession())
      return api<T>(path, { method, body, locale, retried: true });
  }

  if (res.ok) {
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  const problem = (await res.json().catch(() => null)) as ProblemDetail | null;
  if (!problem || typeof problem.status !== "number") {
    // 5xx without a problem body: the proxy's error page while the backend is down, so we never reached the API.
    if (res.status >= 500) throw new NetworkError();
    // 4xx without a body is still a real answer, e.g. Spring Security's bare 401 for a signed-out caller.
    throw new ApiError({ status: res.status });
  }
  throw new ApiError(problem);
}

/** An upload slot from a backend `upload-urls` endpoint: PUT the file to `uploadUrl`, then save `key`. */
/**
 * The backend's CursorPage, for infinite scroll: send `nextCursor` back as `?cursor=` for the next slice; null on the
 * last one. The cursor is opaque: never build or read it.
 */
export type CursorPage<T> = {
  content: T[];
  nextCursor: string | null;
};

/** Spring's PagedModel. `number` is zero-based. */
export type Page<T> = {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
};

export type UploadUrl = {
  key: string;
  uploadUrl: string;
  headers: Record<string, string>;
  expiresAt: string;
};

/** PUTs a file straight to S3 through a presigned URL. */
export async function putPresigned(
  { uploadUrl, headers }: UploadUrl,
  file: File,
) {
  let res: Response;
  try {
    // Content-Length is signed too, but browsers forbid setting it: they derive it from the body (= file.size).
    res = await fetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": headers["Content-Type"] },
    });
  } catch {
    throw new NetworkError();
  }
  if (!res.ok) throw new ApiError({ status: res.status }); // S3 answers XML, not a problem detail
}
