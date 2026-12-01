import { setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

/** Admin console shell: no storefront header, footer or marketing banner. */
export default async function AdminLayout({
  children,
  params,
}: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return (
    <main className="flex flex-1 items-center justify-center bg-night bg-[radial-gradient(circle_at_18%_0%,var(--dusk)_0,var(--night)_40%,var(--night-deep)_75%)] px-4 py-10 text-moon">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
