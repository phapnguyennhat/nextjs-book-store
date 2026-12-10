"use client";

import {
  CircleUserRoundIcon,
  LogOutIcon,
  StoreIcon,
  UserRoundIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { useMyShop } from "@/hooks/use-my-shop";
import { useSession } from "@/hooks/use-session";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useRouter } from "@/i18n/navigation";
import { logout } from "@/lib/api/auth";
import { initials } from "@/lib/initials";

/** Header account slot: avatar + name when signed in, sign-in and sign-up links when not. */
export function UserMenu() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const router = useRouter();
  const { user, setUser } = useSession();
  const { data: shop } = useMyShop();
  const approved = shop?.kycStatus === "APPROVED"; // approved sellers manage their shop in the seller console

  // Loading: hold the slot's size so the header doesn't jump when the user arrives.
  if (user === undefined) {
    return (
      // Same box as the signed-in trigger: avatar circle + name bar (name hidden on phones).
      <span
        aria-hidden="true"
        className="flex items-center gap-2.5 p-0.5 sm:pr-3"
      >
        <span className="size-8 animate-pulse rounded-full bg-night-raised" />
        <span className="hidden h-4 w-24 animate-pulse rounded bg-night-raised sm:block" />
      </span>
    );
  }

  if (user === null) {
    return (
      <div className="flex items-center gap-1">
        <Link
          href="/sign-in"
          aria-label={t("signIn")}
          className="flex size-9 items-center justify-center rounded-full text-sm font-medium whitespace-nowrap text-night-ink transition-colors outline-none hover:bg-night-raised hover:text-moon focus-visible:ring-3 focus-visible:ring-gold/60 sm:w-auto sm:rounded-md sm:px-3"
        >
          <CircleUserRoundIcon aria-hidden="true" className="size-5 sm:hidden" />
          <span className="hidden sm:inline">{t("signIn")}</span>
        </Link>
        {/* Phones: no room beside the icons; the sign-in page links to sign-up. */}
        <Link
          href="/sign-up"
          className="hidden h-9 items-center rounded-md bg-gold px-3 text-sm font-semibold whitespace-nowrap text-night transition-colors outline-none hover:bg-crescent focus-visible:ring-3 focus-visible:ring-gold/60 sm:flex"
        >
          {t("signUp")}
        </Link>
      </div>
    );
  }

  async function signOut() {
    await logout(locale).catch(() => {}); // best effort: the backend clears cookies even for dead tokens
    setUser(null);
    router.replace("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        // Name included: the accessible name must contain the visible text (WCAG 2.5.3).
        aria-label={`${t("account")}: ${user.fullName}`}
        className="flex max-w-56 items-center gap-2.5 rounded-full p-0.5 text-sm text-moon outline-none hover:bg-night-raised focus-visible:ring-3 focus-visible:ring-gold/60 data-[popup-open]:bg-night-raised sm:pr-3"
      >
        <Avatar>
          <AvatarFallback className="bg-dusk text-xs font-bold text-crescent">
            {initials(user.fullName)}
          </AvatarFallback>
        </Avatar>
        {/* Phones: avatar only, so the header row still fits. */}
        <span className="hidden truncate font-semibold sm:inline">
          {user.fullName}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem className="py-2" render={<Link href="/profile" />}>
            <UserRoundIcon />
            {t("profile")}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="py-2"
            render={<Link href={approved ? "/seller" : "/sell"} />}
          >
            <StoreIcon />
            {approved ? t("manageShop") : t("registerShop")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="py-2" onClick={() => void signOut()}>
            <LogOutIcon />
            {t("signOut")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
