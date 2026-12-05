"use client";

import * as React from "react";
import {
  BookOpenIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SettingsIcon,
  StoreIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AdminCentered } from "@/components/admin/admin-centered";
import { AuthCard } from "@/components/auth/auth-card";
import { useSession } from "@/components/session-provider";
import { LogoMark } from "@/components/site/logo-mark";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin/dashboard", key: "dashboard", icon: LayoutDashboardIcon },
  { href: "/admin/shops", key: "shops", icon: StoreIcon },
  { href: "/admin/books", key: "books", icon: BookOpenIcon },
  { href: "/admin/settings", key: "settings", icon: SettingsIcon },
] as const;

const navItem =
  "flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-gold/60";

/**
 * Admin console frame: sidebar on desktop, a scrolling top bar on phones. The role check here only decides
 * what to show: every /api/admin/** call is authorized again by the backend, so a forged client state gets nothing.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user, setUser } = useSession();

  React.useEffect(() => {
    if (user === null)
      router.replace(`/admin/sign-in?next=${encodeURIComponent(pathname)}`);
  }, [user, router, pathname]);

  async function signOut() {
    await logout(locale).catch(() => {}); // best effort: the backend clears cookies even for dead tokens
    setUser(null); // the effect above then sends us to /admin/sign-in
  }

  if (!user) {
    return (
      <AdminCentered>
        <Spinner className="mx-auto size-6" />
      </AdminCentered>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <AdminCentered>
        <AuthCard title={t("title")} description={t("forbidden")}>
          <Button size="lg" className="w-full" onClick={signOut}>
            {t("switchAccount")}
          </Button>
        </AuthCard>
      </AdminCentered>
    );
  }

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex flex-col gap-4 bg-night p-3 text-moon md:sticky md:top-0 md:h-dvh md:w-60 md:shrink-0 md:p-4">
        <div className="flex items-center gap-2.5 px-1 text-lg font-extrabold tracking-tight text-crescent">
          <LogoMark className="size-7" />
          {t("title")}
          <button
            type="button"
            onClick={signOut}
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
          aria-label={t("nav.label")}
          className="-mx-3 overflow-x-auto px-3 md:mx-0 md:px-0"
        >
          <ul className="flex gap-1 md:flex-col">
            {NAV.map(({ href, key, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);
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
            onClick={signOut}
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

      <main className="flex-1 px-4 py-6 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
