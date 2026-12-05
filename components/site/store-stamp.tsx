import { Postmark } from "@/components/site/postmark";
import { cn } from "@/lib/utils";

// A store as a perforated stamp; the postmark lands only when the store is verified.
export function StoreStamp({
  code,
  name,
  genre,
  city,
  tone,
  verifiedOn,
  postmark,
  verifiedLabel,
  delayMs,
}: {
  code: string;
  name: string;
  genre: string;
  city: string;
  tone: string;
  verifiedOn: string | null;
  postmark: string;
  verifiedLabel?: string | null;
  delayMs: number;
}) {
  return (
    <div className="relative">
      <div className="stamp-perforated bg-moon p-2">
        <div
          className={cn(
            "flex aspect-[9/10] flex-col justify-between p-3 sm:p-4",
            tone,
          )}
        >
          <span className="text-[11px] font-medium tabular-nums opacity-90 sm:text-xs">
            {code}
          </span>
          <span className="text-sm leading-tight font-bold sm:text-base">
            {name}
          </span>
          <span className="text-[11px] opacity-90 sm:text-xs">
            {genre} · {city}
          </span>
        </div>
      </div>
      {verifiedOn && (
        <>
          <span className="sr-only">{verifiedLabel}</span>
          <Postmark
            id={code}
            label={postmark}
            date={verifiedOn}
            className="postmark pointer-events-none absolute -top-3 -right-3 w-22 sm:-top-5 sm:-right-6 sm:w-40"
            style={{ animationDelay: `${delayMs}ms` }}
          />
        </>
      )}
    </div>
  );
}
