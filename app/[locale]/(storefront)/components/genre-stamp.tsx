import { BookOpenIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { PublicCategory } from "@/lib/api/category";
import { cn } from "@/lib/utils";

// Stamps without an image take a palette colour by position, so neighbours differ.
const TONES = [
  "bg-teal text-white",
  "bg-ember text-night",
  "bg-gold text-night",
  "bg-dusk text-white",
  "bg-night text-crescent",
];

/** One genre stamp: the category's image under its name, or a coloured stamp with a book icon when it has none. */
export function GenreStamp({
  category,
  name,
  index,
}: {
  category: PublicCategory;
  name: string;
  index: number;
}) {
  const image = category.imageUrl;
  return (
    <Link
      href={`/categories/${category.id}`}
      className={cn(
        "group block rounded-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none hover:-translate-y-1.5 focus-visible:-translate-y-1.5 focus-visible:ring-3 focus-visible:ring-gold/60 motion-reduce:transition-none",
        index % 2
          ? "hover:rotate-2 focus-visible:rotate-2"
          : "hover:-rotate-2 focus-visible:-rotate-2",
      )}
    >
      <span className="stamp-perforated block bg-secondary p-2">
        <span
          className={cn(
            "relative flex aspect-[4/5] flex-col justify-between overflow-hidden p-3",
            image ? "bg-night text-white" : TONES[index % TONES.length],
          )}
        >
          {image && (
            <>
              {/* Plain <img>: presigned S3 links aren't worth configuring next/image remotePatterns for. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
              />
              {/* Keeps the white name readable on any photo. */}
              <span className="absolute inset-0 bg-linear-to-t from-night/85 via-night/20 to-night/40" />
            </>
          )}
          <span className="relative flex items-start justify-between">
            <span className="text-xs font-semibold tracking-[0.12em] uppercase opacity-80">
              Thoth
            </span>
            {!image && (
              <BookOpenIcon
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-7 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none sm:size-8"
              />
            )}
          </span>
          <span className="relative text-base leading-tight font-bold text-balance">
            {name}
          </span>
        </span>
      </span>
    </Link>
  );
}
