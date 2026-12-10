import { ShoppingBagIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { headerIconButton } from "@/components/site/header-icon-button";
import { HeaderSearch } from "@/components/site/header-search";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { UserMenu } from "@/components/site/user-menu";
import { Link } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    // Stays fixed to the top while the page scrolls.
    <header className="sticky top-0 z-40 border-b border-night-line bg-night-deep text-moon">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6 lg:px-16">
        <Logo className="shrink-0" />

        <HeaderSearch />

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Link
            href="/cart"
            aria-label={t("cart", { count: 0 })}
            className={headerIconButton}
          >
            <ShoppingBagIcon aria-hidden="true" className="size-5" />
          </Link>
          <ThemeToggle className={headerIconButton} />
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
