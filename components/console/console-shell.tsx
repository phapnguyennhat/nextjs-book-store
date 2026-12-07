"use client";

import * as React from "react";
import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { LogoMark } from "@/components/site/logo-mark";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { ConsoleHeader } from "./console-header";
import type { ConsoleNavItem } from "./console-nav";

const navItem =
  "flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-gold/60";

/** Console frame shared by the admin and seller consoles: sidebar on desktop, a scrolling top bar on phones. */
export function ConsoleShell({
  title,
  navLabel,
  nav,
  user,
  onSignOut,
  children,
}: {
  title: string;
  navLabel: string;
  nav: readonly ConsoleNavItem[];
  user: { fullName: string; email: string };
  onSignOut: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("Console");
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const section = nav.find(({ href }) => isActive(href));

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex flex-col gap-4 bg-night p-3 text-moon md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:p-4">
        <div className="flex items-center gap-2.5 px-1 text-lg font-extrabold tracking-tight text-crescent">
          {/* The logo leads back to the storefront, the way out of the console. */}
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-gold/60"
          >
            <LogoMark className="size-7 shrink-0" />
            <span className="truncate">{title}</span>
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            aria-label={t("signOut")}
            className={cn(
              navItem,
              "ml-auto px-2 text-night-ink hover:text-moon md:hidden",
            )}
          >
            <LogOutIcon className="size-4" aria-hidden="true" />
          </button>
        </div>

        <nav
          aria-label={navLabel}
          className="-mx-3 overflow-x-auto px-3 md:mx-0 md:px-0"
        >
          <ul className="flex gap-1 md:flex-col">
            {nav.map(({ href, key, icon: Icon }) => {
              const active = isActive(href);
              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      navItem,
                      active
                        ? "bg-night-raised text-crescent"
                        : "text-night-ink hover:bg-night-raised/60 hover:text-moon",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t(`nav.${key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden border-t border-night-line pt-4 md:mt-auto md:block">
          <p className="truncate px-3 text-sm font-semibold">{user.fullName}</p>
          <p className="mb-2 truncate px-3 text-xs text-night-ink">
            {user.email}
          </p>
          <button
            type="button"
            onClick={onSignOut}
            className={cn(
              navItem,
              "w-full text-night-ink hover:bg-night-raised/60 hover:text-moon",
            )}
          >
            <LogOutIcon className="size-4" aria-hidden="true" />
            {t("signOut")}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader
          title={title}
          homeHref={nav[0].href}
          section={section}
        />
        <main className="flex-1 px-4 py-6 md:px-10 md:py-10">{children}</main>
      </div>
    </div>
  );
}
