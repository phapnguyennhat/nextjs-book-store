"use client";

import * as React from "react";
import { useLocale } from "next-intl";

import { Input } from "@/components/ui/input";

/**
 * Whole-đồng amount shown with the locale's thousands separators (vi 1.000, en 1,000). `value` and `onChange`
 * carry digits only, so the form and the API never see the separators.
 */
export function AmountInput({
  value,
  onChange,
  ref,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "ref"> & {
  value: string;
  onChange: (digits: string) => void;
  ref?: React.RefCallback<HTMLInputElement>;
}) {
  const locale = useLocale();
  const input = React.useRef<HTMLInputElement | null>(null);
  // Digits left of the caret after an edit: separators come and go, so the caret is put back by digit count.
  const caret = React.useRef<number | null>(null);
  const shown = value ? new Intl.NumberFormat(locale).format(Number(value)) : "";

  React.useLayoutEffect(() => {
    const el = input.current;
    if (caret.current === null || !el || document.activeElement !== el) return;
    let left = caret.current;
    let i = 0;
    while (left > 0 && i < shown.length) if (/\d/.test(shown[i++])) left--;
    el.setSelectionRange(i, i);
    caret.current = null;
  }, [shown]);

  return (
    <Input
      {...props}
      ref={(el) => {
        input.current = el;
        ref?.(el);
      }}
      inputMode="numeric"
      autoComplete="off"
      value={shown}
      onChange={(e) => {
        const typed = e.target.value;
        const digits = typed.replace(/\D/g, "");
        const kept = digits.replace(/^0+(?=\d)/, "").slice(0, 10); // 10 digits already exceed the 1e9 limit
        const beforeCaret = typed
          .slice(0, e.target.selectionStart ?? typed.length)
          .replace(/\D/g, "").length;
        caret.current = Math.max(0, beforeCaret - (digits.length - kept.length));
        onChange(kept);
      }}
    />
  );
}
