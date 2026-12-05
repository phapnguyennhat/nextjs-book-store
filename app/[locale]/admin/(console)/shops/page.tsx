import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";

import { adminMetadata } from "@/components/admin/admin-placeholder";
import { AdminShops } from "@/components/admin/admin-shops";
import { Spinner } from "@/components/ui/spinner";
import type { routing } from "@/i18n/routing";

export const generateMetadata = adminMetadata("shops");

export default async function AdminShopsPage({
  params,
}: PageProps<"/[locale]/admin/shops">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  // AdminShops reads the URL's search params, which only exist in the browser: the page prerenders this fallback.
  return (
    <Suspense fallback={<Spinner className="mx-auto mt-16 size-6" />}>
      <AdminShops />
    </Suspense>
  );
}
