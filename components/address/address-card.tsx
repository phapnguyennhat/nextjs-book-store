"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAddressMutations } from "@/hooks/use-addresses";
import type { Address } from "@/lib/api/address";
import { errorText } from "@/lib/api/error-text";

/** One saved address with its actions (profile address book). */
export function AddressCard({
  address,
  onEdit,
  onDelete,
}: {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
}) {
  const t = useTranslations("Address.card");
  const te = useTranslations("Errors");
  const { setDefault } = useAddressMutations();

  async function makeDefault() {
    try {
      await setDefault.mutateAsync(address.id);
      toast.success(t("defaultSet"));
    } catch (error) {
      toast.error(errorText(error, te));
    }
  }

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{address.recipientName}</span>
            <span className="text-muted-foreground tabular-nums">{address.phone}</span>
            {address.isDefault && <Badge>{t("default")}</Badge>}
          </div>
          <p>{address.address}</p>
          {address.detail && (
            <p className="text-muted-foreground">{address.detail}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!address.isDefault && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={setDefault.isPending}
              onClick={() => void makeDefault()}
            >
              {t("makeDefault")}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("edit")}
            title={t("edit")}
            onClick={() => onEdit(address)}
          >
            <PencilIcon aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("delete")}
            title={t("delete")}
            onClick={() => onDelete(address)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
