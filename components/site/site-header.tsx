import { ShoppingBagIcon, StoreIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { HeaderSearch } from "@/components/site/header-search";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { Logo } from "@/components/site/logo";
import { UserMenu } from "@/components/site/user-menu";
import { Link } from "@/i18n/navigation";

const navLink =
  "flex items-center gap-2 rounded-md px-2 py-2 text-night-ink sm:px-3 transition-colors hover:text-moon focus-visible:ring-3 focus-visible:ring-gold/60 focus-visible:outline-none";

export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    // Stays fixed to the top while the page scrolls.
    <header className="sticky top-0 z-40 border-b border-night-line bg-night-deep text-moon">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-16">
        <Logo />

        <HeaderSearch />

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <nav
            aria-label={t("mainNav")}
            className="flex items-center gap-1 text-sm"
          >
            <Link href="/sell" className={`hidden sm:flex ${navLink}`}>
              <StoreIcon aria-hidden="true" className="size-4" />
              {t("sell")}
            </Link>
            <Link href="/cart" className={navLink}>
              <ShoppingBagIcon aria-hidden="true" className="size-4" />
              {/* Below 400px the header cannot fit the label next to the account avatar; keep it for screen readers. */}
              <span className="whitespace-nowrap tabular-nums max-[399px]:sr-only">
                {t("cart", { count: 0 })}
              </span>
            </Link>
          </nav>
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
