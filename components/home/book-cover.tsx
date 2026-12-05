import type { Book } from "@/lib/mock/catalog";
import { cn } from "@/lib/utils";

// An authored typographic jacket: cloth colour, ink colour and one of four layouts.
export function BookCover({ book }: { book: Book }) {
  const { style, cloth, ink } = book.cover;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "@container relative aspect-[2/3] overflow-hidden rounded-[3px] transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none",
        cloth,
        ink,
      )}
    >
      {/* spine crease */}
      <span className="absolute inset-y-0 left-[5%] w-px bg-black/20" />
      <span className="absolute inset-y-0 left-[5%] ml-px w-px bg-white/15" />
      <div className="absolute inset-0 flex flex-col py-[9cqw] pr-[8cqw] pl-[13cqw]">
        {style === "band" && (
          <>
            <p className="text-[6.5cqw] font-semibold tracking-wide uppercase opacity-85">
              {book.author}
            </p>
            <p className="my-auto border-y-[1.5cqw] border-current py-[5cqw] text-[11cqw] leading-[1.05] font-extrabold text-balance">
              {book.title}
            </p>
          </>
        )}
        {style === "frame" && (
          <div className="flex flex-1 flex-col items-center justify-center gap-[5cqw] rounded-[2px] border-[1.2cqw] border-current p-[6cqw] text-center">
            <p className="text-[11cqw] leading-[1.05] font-extrabold text-balance">
              {book.title}
            </p>
            <span className="h-[1.2cqw] w-[20cqw] bg-current" />
            <p className="text-[6.5cqw] font-medium opacity-85">
              {book.author}
            </p>
          </div>
        )}
        {style === "disc" && (
          <>
            <span className="mx-auto mt-[2cqw] aspect-square w-[46cqw] rounded-full border-[1.5cqw] border-current shadow-[inset_-9cqw_3cqw_0_0_currentColor] opacity-90" />
            <p className="mt-auto text-[10.5cqw] leading-[1.05] font-extrabold text-balance">
              {book.title}
            </p>
            <p className="mt-[3cqw] text-[6.5cqw] font-medium opacity-85">
              {book.author}
            </p>
          </>
        )}
        {style === "stack" && (
          <>
            <p className="text-[13cqw] leading-[0.98] font-extrabold tracking-tight break-words hyphens-auto">
              {book.title}
            </p>
            <p className="mt-auto border-t-[1cqw] border-current pt-[3cqw] text-[6.5cqw] font-semibold tracking-wide uppercase opacity-85">
              {book.author}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
