"use client";

import { useTranslations } from "next-intl";

import { ThemeToggle } from "@/components/site/theme-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link, usePathname } from "@/i18n/navigation";

import { ADMIN_NAV } from "./admin-nav";

export function AdminHeader() {
  const t = useTranslations("Admin");
  const pathname = usePathname();
  const section = ADMIN_NAV.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4 md:px-10">
      <Breadcrumb aria-label={t("breadcrumb")}>
        <BreadcrumbList>
          <BreadcrumbItem>
            {section ? (
              <BreadcrumbLink render={<Link href="/admin/dashboard" />}>
                {t("title")}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{t("title")}</BreadcrumbPage>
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
      <ThemeToggle className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50" />
    </header>
  );
}
