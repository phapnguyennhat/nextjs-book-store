"use client";

import * as React from "react";
import { MapPinIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AddressCard } from "@/components/address/address-card";
import { AddressDeleteDialog } from "@/components/address/address-delete-dialog";
import { AddressFormDialog } from "@/components/address/address-form-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddresses } from "@/hooks/use-addresses";
import type { Address } from "@/lib/api/address";
import { errorText } from "@/lib/api/error-text";

/** The address book: saved addresses, add / edit in a dialog, delete with confirmation. */
export function AddressList() {
  const t = useTranslations("Profile.addresses");
  const te = useTranslations("Errors");
  const query = useAddresses();
  const [editing, setEditing] = React.useState<Address | "new" | null>(null);
  const [deleting, setDeleting] = React.useState<Address | null>(null);
  const addresses = query.data;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => setEditing("new")}>
          <PlusIcon data-icon="inline-start" />
          {t("add")}
        </Button>
      </div>

      {query.isError && (
        <Alert variant="destructive">
          <AlertDescription>{errorText(query.error, te)}</AlertDescription>
        </Alert>
      )}
      {query.isPending && !query.isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      )}
      {addresses?.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
          <MapPinIcon className="size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-bold">{t("emptyTitle")}</h2>
          <p className="max-w-md text-sm text-muted-foreground">{t("emptyBody")}</p>
        </div>
      )}
      {addresses?.map((address) => (
        <AddressCard
          key={address.id}
          address={address}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      ))}

      <AddressFormDialog target={editing} onClose={() => setEditing(null)} />
      <AddressDeleteDialog address={deleting} onClose={() => setDeleting(null)} />
    </section>
  );
}
