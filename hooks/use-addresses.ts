"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { useSession } from "@/hooks/use-session";
import {
  createAddress,
  deleteAddress,
  listAddresses,
  setDefaultAddress,
  updateAddress,
  type AddressRequest,
} from "@/lib/api/address";

const ADDRESSES = ["addresses"] as const;

/** The signed-in user's address book, default first. */
export function useAddresses() {
  const locale = useLocale();
  const { user } = useSession();
  return useQuery({
    queryKey: [...ADDRESSES, locale],
    queryFn: () => listAddresses(locale),
    enabled: !!user,
    staleTime: 30_000,
  });
}

/** Every change can move the default flag of other addresses, so each one refetches the list. */
export function useAddressMutations() {
  const locale = useLocale();
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: ADDRESSES });

  return {
    save: useMutation({
      mutationFn: ({ id, body }: { id?: number; body: AddressRequest }) =>
        id ? updateAddress(id, body, locale) : createAddress(body, locale),
      onSuccess,
    }),
    setDefault: useMutation({
      mutationFn: (id: number) => setDefaultAddress(id, locale),
      onSuccess,
    }),
    remove: useMutation({
      mutationFn: (id: number) => deleteAddress(id, locale),
      onSuccess,
    }),
  };
}
