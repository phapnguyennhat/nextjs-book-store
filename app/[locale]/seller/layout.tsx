import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { SellerShell } from "./components/seller-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Seller console: same sidebar frame as the admin console, no storefront header or footer. */
export default async function SellerLayout({
  children,
  params,
}: LayoutProps<"/[locale]/seller">) {
  const { locale } = await params;
  setRequestLocale(locale as (typeof routing.locales)[number]);

  return <SellerShell>{children}</SellerShell>;
}
