import type * as React from "react";

/** One label/value row inside a DetailSection; a missing value shows "–". */
export function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{value ?? "–"}</dd>
    </>
  );
}
