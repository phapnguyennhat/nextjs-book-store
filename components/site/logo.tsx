import { LogoMark } from "@/components/site/logo-mark";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 rounded-md text-2xl font-extrabold tracking-tight text-crescent outline-none focus-visible:ring-3 focus-visible:ring-gold/60",
        className,
      )}
    >
      <LogoMark />
      Thoth
    </Link>
  );
}
