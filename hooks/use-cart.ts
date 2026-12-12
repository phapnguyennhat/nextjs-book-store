"use client";

import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { useSession } from "@/hooks/use-session";
import {
  addToCart,
  getCartSummary,
  listCartItems,
  removeCartItem,
  removeSelectedCartItems,
  updateCartItem,
  updateCartSelection,
  type CartItem,
} from "@/lib/api/cart";
import type { CursorPage } from "@/lib/api/client";

const CART_ROOT = ["cart"] as const;

export function useCartSummary() {
  const locale = useLocale();
  const { user } = useSession();

  return useQuery({
    queryKey: [...CART_ROOT, "summary", locale],
    queryFn: () => getCartSummary(locale),
    enabled: !!user,
    staleTime: 30_000,
  });
}

export function useCartItems(enabled: boolean, size = 12) {
  const locale = useLocale();
  const { user } = useSession();

  return useInfiniteQuery({
    queryKey: [...CART_ROOT, "items", size, locale],
    queryFn: ({ pageParam }) => listCartItems(pageParam, size, locale),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    enabled: !!user && enabled,
    staleTime: 30_000,
  });
}

export function useAddToCart() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookId, quantity }: { bookId: number; quantity: number }) =>
      addToCart(bookId, quantity, locale),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CART_ROOT });
    },
  });
}

export function useUpdateCartItem() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      patch,
    }: {
      itemId: number;
      patch: { quantity?: number; selected?: boolean };
    }) => updateCartItem(itemId, patch, locale),
    onSuccess: (updated) => {
      queryClient.setQueriesData<InfiniteData<CursorPage<CartItem>>>(
        { queryKey: [...CART_ROOT, "items"] },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              content: page.content.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            })),
          },
      );
      void queryClient.invalidateQueries({
        queryKey: [...CART_ROOT, "summary"],
      });
    },
  });
}

export function useUpdateCartSelection() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      selected,
      shopId,
    }: {
      selected: boolean;
      shopId: number | null;
    }) => updateCartSelection(selected, shopId, locale),
    onSuccess: (summary) => {
      queryClient.setQueryData([...CART_ROOT, "summary", locale], summary);
      void queryClient.invalidateQueries({ queryKey: [...CART_ROOT, "items"] });
    },
  });
}

export function useRemoveCartItem() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: number) => removeCartItem(itemId, locale),
    onSuccess: (_, itemId) => {
      queryClient.setQueriesData<InfiniteData<CursorPage<CartItem>>>(
        { queryKey: [...CART_ROOT, "items"] },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              content: page.content.filter((item) => item.id !== itemId),
            })),
          },
      );
      void queryClient.invalidateQueries({ queryKey: CART_ROOT });
    },
  });
}

export function useRemoveSelectedCartItems() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeSelectedCartItems(locale),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CART_ROOT });
    },
  });
}
