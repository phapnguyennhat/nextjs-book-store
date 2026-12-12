"use client";

import * as React from "react";
import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { AddressFormDialog } from "@/components/address/address-form-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddresses } from "@/hooks/use-addresses";
import { errorText } from "@/lib/api/error-text";
import { Link } from "@/i18n/navigation";

/** Pick where the order goes: a saved address (the default one preselected) or a new one added on the spot. */
export function CheckoutAddress() {
  const t = useTranslations("Checkout.address");
  const te = useTranslations("Errors");
  const query = useAddresses();
  const [picked, setPicked] = React.useState<number | null>(null);
  const [adding, setAdding] = React.useState(false);

  const addresses = query.data;
  // the list comes default-first; fall back to it when nothing (or a deleted address) is picked
  const chosen =
    addresses?.find((a) => a.id === picked) ?? addresses?.[0] ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold">{t("title")}</CardTitle>
        <CardDescription>
          {t("lead")}{" "}
          <Link href="/profile/addresses" className="underline underline-offset-4">
            {t("manage")}
          </Link>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {query.isError && (
          <Alert variant="destructive">
            <AlertDescription>{errorText(query.error, te)}</AlertDescription>
          </Alert>
        )}
        {query.isPending && !query.isError && <Skeleton className="h-24 rounded-xl" />}
        {addresses?.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        )}

        {addresses && addresses.length > 0 && (
          <RadioGroup
            value={chosen ? String(chosen.id) : ""}
            onValueChange={(value) => setPicked(Number(value))}
            aria-label={t("title")}
            className="gap-3"
          >
            {addresses.map((a) => (
              <label
                key={a.id}
                htmlFor={`checkout-address-${a.id}`}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm has-data-checked:border-primary has-data-checked:bg-muted/50"
              >
                <RadioGroupItem value={String(a.id)} id={`checkout-address-${a.id}`} className="mt-1" />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{a.recipientName}</span>
                    <span className="text-muted-foreground tabular-nums">{a.phone}</span>
                    {a.isDefault && <Badge>{t("default")}</Badge>}
                  </span>
                  <span>{a.address}</span>
                  {a.detail && <span className="text-muted-foreground">{a.detail}</span>}
                </span>
              </label>
            ))}
          </RadioGroup>
        )}

        <Button type="button" variant="outline" className="self-start" onClick={() => setAdding(true)}>
          <PlusIcon data-icon="inline-start" />
          {t("add")}
        </Button>
      </CardContent>

      <AddressFormDialog
        target={adding ? "new" : null}
        onClose={() => setAdding(false)}
        onSaved={(saved) => setPicked(saved.id)}
      />
    </Card>
  );
}
