import { cn } from "@/lib/utils";

// Thoth's lunar headdress: a full moon disc cradled between upturned crescent horns.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <path
        d="M6.6 4A13 13 0 1 0 25.4 4A11 11 0 1 1 6.6 4Z"
        fill="var(--gold)"
      />
      <circle cx="16" cy="13" r="5.5" fill="var(--moon)" />
    </svg>
  );
}
