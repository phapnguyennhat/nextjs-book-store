import type { ShopRow } from "@/lib/api/admin";

/** A state-changing row action waiting for confirmation. */
export type ShopAction = {
  type: "approve" | "reject" | "lock" | "unlock";
  row: ShopRow;
};
