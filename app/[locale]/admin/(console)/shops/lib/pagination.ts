/**
 * Page numbers to show (1-based), with "…" for gaps: always the first and last page, plus the current page and
 * one neighbour on each side. A gap of a single page shows that page instead of an ellipsis.
 */
export function pageItems(current: number, total: number): (number | "…")[] {
  const shown = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...shown]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  for (const p of pages) {
    const prev = items.at(-1);
    if (typeof prev === "number" && p - prev === 2) items.push(p - 1);
    else if (typeof prev === "number" && p - prev > 2) items.push("…");
    items.push(p);
  }
  return items;
}
