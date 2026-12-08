/** The cover photo at a book's 2:3 proportion. */
export function BookCover({ url }: { url: string }) {
  return (
    <div className="aspect-[2/3] overflow-hidden rounded-[3px] bg-muted transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
      {/* Plain <img>: presigned S3 links aren't worth configuring next/image remotePatterns for. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" loading="lazy" className="size-full object-cover" />
    </div>
  );
}
