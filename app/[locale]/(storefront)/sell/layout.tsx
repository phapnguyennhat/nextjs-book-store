/** Night backdrop and column for the seller onboarding page. */
export default function SellLayout({
  children,
}: LayoutProps<"/[locale]/sell">) {
  return (
    <div className="flex-1 bg-night bg-[radial-gradient(circle_at_18%_0%,var(--dusk)_0,var(--night)_40%,var(--night-deep)_75%)] text-moon">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-16 lg:py-16">
        {children}
      </div>
    </div>
  );
}
