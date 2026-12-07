import { redirect } from "@/i18n/navigation";
import type { routing } from "@/i18n/routing";

export default async function SellerIndex({
  params,
}: PageProps<"/[locale]/seller">) {
  const { locale } = await params;
  redirect({
    href: "/seller/dashboard",
    locale: locale as (typeof routing.locales)[number],
  });
}
