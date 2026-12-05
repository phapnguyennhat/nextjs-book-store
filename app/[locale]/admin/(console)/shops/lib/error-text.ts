import { ApiError } from "@/lib/api/client";

/** The backend's translated detail when it sent one (e.g. "KYC is not waiting for review"), else a generic line. */
export function errorText(
  error: unknown,
  te: (key: "network" | "unexpected") => string,
) {
  if (error instanceof ApiError)
    return error.problem.detail ?? te("unexpected");
  return te("network");
}
