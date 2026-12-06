"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import {
  createCategory,
  deleteCategory,
  listCategories,
  reorderCategories,
  updateCategory,
  type Category,
  type CategoryRequest,
} from "@/lib/api/category";

const categoryKeys = { all: ["admin", "categories"] as const };

/** Image links are presigned for an hour; refetching on focus keeps them fresh long before that. */
export function useCategories() {
  const locale = useLocale();
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => listCategories(locale),
  });
}

/** Creates when `id` is undefined, else updates. Resolves after the list is refetched. */
export function useSaveCategory() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: CategoryRequest }) =>
      id === undefined
        ? createCategory(body, locale)
        : updateCategory(id, body, locale),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

export function useDeleteCategory() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCategory(id, locale),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
  });
}

/**
 * Saves a new order. The table moves at once (optimistic) and snaps back if the save fails. Also refreshes
 * the storefront's list (["categories"]) in case this browser has it cached.
 */
export function useReorderCategories() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: number[]) => reorderCategories(ids, locale),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: categoryKeys.all });
      const previous = queryClient.getQueryData<Category[]>(categoryKeys.all);
      if (previous) {
        const byId = new Map(previous.map((c) => [c.id, c]));
        queryClient.setQueryData(
          categoryKeys.all,
          ids.map((id) => byId.get(id)!),
        );
      }
      return { previous };
    },
    onError: (_error, _ids, context) =>
      queryClient.setQueryData(categoryKeys.all, context?.previous),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["categories"] }),
      ]),
  });
}
