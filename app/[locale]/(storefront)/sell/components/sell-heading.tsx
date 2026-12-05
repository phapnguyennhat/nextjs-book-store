/** Title and lead at the top of an onboarding step. */
export function SellHeading({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mb-8 flex flex-col gap-1.5">
      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="max-w-2xl text-sm text-muted-foreground">{lead}</p>
    </div>
  );
}
