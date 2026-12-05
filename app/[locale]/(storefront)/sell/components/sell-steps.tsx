"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * Progress through onboarding. `progress` is how far the seller got, `viewing` the step on screen. With
 * onSelect, step 1 and the step in progress are buttons, so the seller can go back to the store and return.
 */
export function SellSteps({
  progress,
  viewing,
  done,
  onSelect,
}: {
  progress: number;
  viewing: number;
  done: boolean;
  onSelect?: (step: number) => void;
}) {
  const t = useTranslations("Home.sellSteps");
  const steps = ["register", "kyc", "review"] as const;
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {steps.map((step, i) => {
        const state =
          i < progress || done ? "done" : i === progress ? "current" : "todo";
        const content = (
          <>
            <span className="text-xs font-semibold tabular-nums text-night-ink">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="font-semibold">{t(`${step}.title`)}</span>
            <span className="text-sm text-night-ink">{t(`${step}.body`)}</span>
          </>
        );
        const navigable =
          onSelect && i !== viewing && (i === 0 || i === progress);
        return (
          <li
            key={step}
            aria-current={i === viewing ? "step" : undefined}
            className={cn(
              "border-t-2",
              i === viewing || state === "done"
                ? "border-gold"
                : "border-night-line",
              state === "todo" && "text-night-ink",
            )}
          >
            {navigable ? (
              <button
                type="button"
                onClick={() => onSelect(i)}
                className="flex w-full flex-col gap-1 px-2 pt-3 pb-2 text-left transition-colors hover:bg-night-raised/60 focus-visible:ring-3 focus-visible:ring-gold/60 focus-visible:outline-none [&>span:nth-child(2)]:underline-offset-4 hover:[&>span:nth-child(2)]:underline"
              >
                {content}
              </button>
            ) : (
              <div className="flex flex-col gap-1 px-2 pt-3 pb-2">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
