"use client";

import { MapPinIcon, PackageIcon, StoreIcon, UserRoundIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { useMyShop } from "@/hooks/use-my-shop";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Account sections: a sidebar on desktop, a scrollable tab row on phones. */
export function AccountNav() {
  const t = useTranslations("Profile.nav");
  const th = useTranslations("Header");
  const pathname = usePathname();
  const { data: shop } = useMyShop();
  const approved = shop?.kycStatus === "APPROVED";

  const items = [
    { href: "/profile", label: t("profile"), icon: UserRoundIcon, exact: true },
    {
      // same link and wording as the header menu
      href: approved ? "/seller" : "/sell",
      label: approved ? th("manageShop") : th("registerShop"),
      icon: StoreIcon,
      exact: false,
    },
    {
      href: "/profile/addresses",
      label: t("addresses"),
      icon: MapPinIcon,
      exact: false,
    },
    {
      href: "/profile/orders",
      label: t("orders"),
      icon: PackageIcon,
      exact: false,
    },
  ];

  return (
    // md:top-24 = the sticky SiteHeader (h-18 + 1px border) plus a 24px gap; keep it in step with the header height.
    <nav
      aria-label={t("label")}
      className="-mx-4 overflow-x-auto border-b px-4 pb-3 sm:-mx-6 sm:px-6 md:mx-0 md:self-start md:border-b-0 md:px-0 md:pb-0 md:sticky md:top-24"
    >
      <ul className="flex gap-1 md:flex-col">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
