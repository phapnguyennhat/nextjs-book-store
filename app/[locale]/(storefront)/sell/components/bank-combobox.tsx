"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { listBanks, type Bank } from "@/lib/api/shop";

// Lowercase, accents stripped, so "ngoai thuong" finds "Ngoại Thương".
const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Searchable bank picker; the form value is the bank's VietQR code (e.g. "VCB"). */
export function BankCombobox({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
  onBlur: () => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
}) {
  const t = useTranslations("Kyc");
  const locale = useLocale();
  const [banks, setBanks] = React.useState<Bank[] | null>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    listBanks(locale).then(setBanks, () => setFailed(true));
  }, [locale]);

  const selected = banks?.find((b) => b.code === value) ?? null;

  return (
    <Combobox
      items={banks ?? []}
      value={selected}
      onValueChange={(bank: Bank | null) => onChange(bank?.code ?? "")}
      itemToStringLabel={(b: Bank) => `${b.shortName} (${b.code})`}
      itemToStringValue={(b: Bank) => b.code}
      isItemEqualToValue={(a: Bank, b: Bank) => a.code === b.code}
      filter={(b: Bank, q) =>
        fold(`${b.code} ${b.shortName} ${b.name}`).includes(fold(q.trim()))
      }
      disabled={disabled}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={t(
          banks ? "bankSearch" : failed ? "bankLoadFailed" : "bankLoading",
        )}
        disabled={disabled || (!banks && !failed)}
        onBlur={onBlur}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
      <ComboboxContent>
        <ComboboxEmpty>
          {failed ? t("bankLoadFailed") : t("bankNone")}
        </ComboboxEmpty>
        <ComboboxList>
          {(b: Bank) => (
            <ComboboxItem key={b.code} value={b}>
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny remote logos, no need for next/image config */}
              <img
                src={b.logo}
                alt=""
                className="h-5 w-10 shrink-0 object-contain"
              />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{b.shortName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {b.name}
                </span>
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
