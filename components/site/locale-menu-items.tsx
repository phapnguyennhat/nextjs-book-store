"use client";

import { CheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** One link per language to the current page. Reads the pathname, which is runtime data on dynamic routes. */
export function LocaleMenuItems() {
  const t = useTranslations("LocaleSwitcher");
  const active = useLocale();
  const pathname = usePathname();

  return routing.locales.map((locale) => (
    <DropdownMenuItem
      key={locale}
      className="py-2"
      render={
        <Link
          href={pathname}
          locale={locale}
          lang={locale}
          aria-current={locale === active ? "true" : undefined}
        />
      }
    >
      {t(locale)}
      {locale === active && <CheckIcon aria-hidden="true" className="ml-auto" />}
    </DropdownMenuItem>
  ));
}
