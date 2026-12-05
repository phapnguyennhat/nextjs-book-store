/**
 * dd/mm/yyyy, the admin's chosen format in every locale. A date-only value ("2026-11-12") is reformatted as
 * written, since parsing it would read it as UTC midnight and could shift the day; a timestamp shows in local time.
 */
export function formatDate(value: string): string {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`;
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
