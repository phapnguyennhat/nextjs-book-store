"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useLocale } from "next-intl";

import {
  listShops,
  reviewShop,
  setShopLocked,
  shopCounts,
  shopKyc,
  type ShopFilter,
  type ShopSort,
} from "@/lib/api/admin";

/**
 * Cache keys for the admin shops page. Every key starts with `all`, so one invalidation after an action refreshes
 * counts, lists and details together, while a sort or page change only touches its own list key.
 */
export const shopKeys = {
  all: ["admin", "shops"] as const,
  counts: () => [...shopKeys.all, "counts"] as const,
  list: (params: ShopListParams) => [...shopKeys.all, "list", params] as const,
  kyc: (shopId: number) => [...shopKeys.all, "kyc", shopId] as const,
};

export type ShopListParams = {
  filter: ShopFilter | null;
  q: string;
  sort: ShopSort | null;
  page: number;
  size: number;
};

export function useShopCounts() {
  const locale = useLocale();
  return useQuery({
    queryKey: shopKeys.counts(),
    queryFn: () => shopCounts(locale),
  });
}

export function useShopList(params: ShopListParams) {
  const locale = useLocale();
  return useQuery({
    queryKey: shopKeys.list(params),
    queryFn: () =>
      listShops(
        params.filter,
        params.q,
        params.sort,
        params.page,
        params.size,
        locale,
      ),
    // Keep showing the current rows while the next sort/page/search loads, instead of a spinner.
    placeholderData: keepPreviousData,
  });
}

/** Document links in the KYC are presigned for 5 minutes, well past this 1-minute freshness. */
export function useShopKyc(shopId: number | undefined, enabled: boolean) {
  const locale = useLocale();
  return useQuery({
    queryKey: shopKeys.kyc(shopId ?? 0),
    queryFn: () => shopKyc(shopId!, locale),
    enabled: enabled && shopId !== undefined,
    staleTime: 60_000,
  });
}

export type ShopActionInput =
  | { type: "approve"; shopId: number }
  | { type: "reject"; shopId: number; reason: string }
  | { type: "lock" | "unlock"; shopId: number };

/** Approve, reject, lock or unlock. Resolves only after the affected data is refetched, so the dialog closes on fresh numbers. */
export function useShopAction() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ShopActionInput) => {
      if (input.type === "approve")
        await reviewShop(input.shopId, "APPROVED", undefined, locale);
      else if (input.type === "reject")
        await reviewShop(input.shopId, "REJECTED", input.reason, locale);
      else await setShopLocked(input.shopId, input.type === "lock", locale);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shopKeys.all }),
  });
}
