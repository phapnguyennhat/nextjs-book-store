import type * as React from "react";

import { Separator } from "@/components/ui/separator";

/** A titled group of label/value rows in the shop detail dialog. */
export function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <Separator />
      <h3 className="font-semibold">{title}</h3>
      <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-1.5">
        {children}
      </dl>
    </section>
  );
}
