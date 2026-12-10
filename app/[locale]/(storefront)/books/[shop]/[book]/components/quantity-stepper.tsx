"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

/** − n + between 1 and `max`; the number is announced to screen readers as it changes. */
export function QuantityStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const t = useTranslations("BookPage");

  return (
    <div
      role="group"
      aria-label={t("quantity")}
      className="inline-flex h-11 w-fit items-center rounded-lg border border-border"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t("decrease")}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon aria-hidden="true" />
      </Button>
      <output aria-live="polite" className="w-10 text-center font-semibold tabular-nums">
        {value}
      </output>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t("increase")}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon aria-hidden="true" />
      </Button>
    </div>
  );
}
