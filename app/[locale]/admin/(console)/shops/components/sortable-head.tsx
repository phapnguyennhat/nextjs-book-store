import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Column header that sorts on click; aria-sort tells screen readers the current order. */
export function SortableHead({
  label,
  dir,
  onSort,
  className,
}: {
  label: string;
  dir: "asc" | "desc" | null;
  onSort: () => void;
  className?: string;
}) {
  const Icon =
    dir === "asc"
      ? ArrowUpIcon
      : dir === "desc"
        ? ArrowDownIcon
        : ArrowUpDownIcon;
  return (
    <TableHead
      className={className}
      aria-sort={
        dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"
      }
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
          dir && "text-foreground",
        )}
      >
        {label}
        <Icon
          className={cn("size-3.5", !dir && "text-muted-foreground/60")}
          aria-hidden="true"
        />
      </button>
    </TableHead>
  );
}
