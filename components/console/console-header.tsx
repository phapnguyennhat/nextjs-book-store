"use client";

import { useTranslations } from "next-intl";

import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { ThemeToggle } from "@/components/site/theme-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";

import type { ConsoleNavItem } from "./console-nav";

export function ConsoleHeader({
  title,
  homeHref,
  section,
}: {
  title: string;
  homeHref: string;
  section?: ConsoleNavItem;
}) {
  const t = useTranslations("Console");

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4 md:px-10">
      <Breadcrumb aria-label={t("breadcrumb")}>
        <BreadcrumbList>
          <BreadcrumbItem>
            {section ? (
              <BreadcrumbLink render={<Link href={homeHref} />}>
                {title}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{title}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {section && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{t(`nav.${section.key}`)}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-1">
        <ThemeToggle className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50" />
        <LocaleSwitcher className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 data-[popup-open]:bg-muted data-[popup-open]:text-foreground" />
      </div>
    </header>
  );
}
