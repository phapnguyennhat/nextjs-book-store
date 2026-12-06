"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { ApiError } from "@/lib/api/client";
import { myShop } from "@/lib/api/shop";

/** The signed-in user's shop, or null when they have none (the API's 404). */
export function useMyShop() {
  const locale = useLocale();
  const { user } = useSession();
  return useQuery({
    queryKey: ["my-shop", locale],
    queryFn: () =>
      myShop(locale).catch((e) => {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }),
    enabled: !!user,
    retry: false,
    staleTime: 5 * 60_000, // KYC is reviewed by hand, so the status changes rarely
  });
}
