"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** − n + between 1 and `max`; the number is announced to screen readers as it changes. */
export function QuantityStepper({
  value,
  max,
  onChange,
  disabled = false,
  size = "default",
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: "default" | "sm";
}) {
  const t = useTranslations("BookPage");
  const compact = size === "sm";

  return (
    <div
      role="group"
      aria-label={t("quantity")}
      className={cn(
        "inline-flex w-fit items-center rounded-lg border border-border",
        compact ? "h-9" : "h-11",
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon-sm" : "icon"}
        aria-label={t("decrease")}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        className={cn(
          "text-center font-semibold tabular-nums",
          compact ? "w-8 text-sm" : "w-10",
        )}
      >
        {value}
      </output>
      <Button
        type="button"
        variant="ghost"
        size={compact ? "icon-sm" : "icon"}
        aria-label={t("increase")}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon aria-hidden="true" />
      </Button>
    </div>
  );
}
