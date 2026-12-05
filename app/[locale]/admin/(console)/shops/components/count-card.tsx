"use client";

import type * as React from "react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useCountUp } from "../hooks/use-count-up";

/** Read-only total whose number counts up to each new value; null shows "–" while loading. */
export function CountCard({
  label,
  icon: Icon,
  count,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  count: number | null;
}) {
  const shown = useCountUp(count);
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          {Icon && <Icon className="size-3.5" aria-hidden />}
          {label}
        </CardDescription>
        <CardTitle className="text-3xl font-extrabold tabular-nums">
          {count === null ? "–" : shown}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}
