/** Night backdrop with a centered card column: admin sign-in and the "not an admin" screen. */
export function AdminCentered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-night bg-[radial-gradient(circle_at_18%_0%,var(--dusk)_0,var(--night)_40%,var(--night-deep)_75%)] px-4 py-10 text-moon">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
