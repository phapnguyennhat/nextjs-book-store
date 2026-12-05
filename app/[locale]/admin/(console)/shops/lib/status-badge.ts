import type { ReviewedStatus } from "@/lib/api/admin";

/** Badge variant for each KYC status. */
export const STATUS_BADGE = {
  PENDING: "outline",
  APPROVED: "default",
  REJECTED: "destructive",
} as const satisfies Record<ReviewedStatus, string>;
