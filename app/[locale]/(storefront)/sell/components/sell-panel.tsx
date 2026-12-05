import type * as React from "react";

/** Card that holds the current onboarding step. */
export function SellPanel({ children }: { children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl bg-card text-card-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.55)]">
      <div aria-hidden="true" className="h-1 bg-gold" />
      <div className="p-6 sm:p-10">{children}</div>
    </section>
  );
}
