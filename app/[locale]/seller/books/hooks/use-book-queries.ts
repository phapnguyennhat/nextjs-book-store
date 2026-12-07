"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useLocale } from "next-intl";

import {
  createBook,
  deleteBook,
  listMyBooks,
  setBookHidden,
  updateBook,
  type BookRequest,
} from "@/lib/api/book";
import { listPublicCategories } from "@/lib/api/category";

export const BOOK_PAGE_SIZE = 20;
const bookKeys = { all: ["my-books"] as const };

/** One page (0-based). The previous page stays on screen while the next loads. */
export function useMyBooks(page: number) {
  const locale = useLocale();
  return useQuery({
    queryKey: [...bookKeys.all, page],
    queryFn: () => listMyBooks(page, BOOK_PAGE_SIZE, locale),
    placeholderData: keepPreviousData,
  });
}

/** The storefront's category list; same key as the home page, so it is shared. */
export function useCategoryOptions() {
  const locale = useLocale();
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => listPublicCategories(locale),
    staleTime: 30 * 60_000,
  });
}

/** Creates when `id` is undefined, else updates. Resolves after the list is refetched. */
export function useSaveBook() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: BookRequest }) =>
      id === undefined
        ? createBook(body, locale)
        : updateBook(id, body, locale),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookKeys.all }),
  });
}

export function useSetBookHidden() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hidden }: { id: number; hidden: boolean }) =>
      setBookHidden(id, hidden, locale),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookKeys.all }),
  });
}

export function useDeleteBook() {
  const locale = useLocale();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteBook(id, locale),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookKeys.all }),
  });
}
