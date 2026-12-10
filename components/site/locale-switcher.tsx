"use client";

import { Suspense } from "react";
import { LanguagesIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { headerIconButton } from "@/components/site/header-icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { LocaleMenuItems } from "./locale-menu-items";

/** `className` overrides the trigger colours, like ThemeToggle, for use outside the dark site header. */
export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("LocaleSwitcher");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("label")}
        className={cn(headerIconButton, className)}
      >
        <LanguagesIcon aria-hidden="true" className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {/* the items read the pathname: kept behind Suspense so the header stays in the static shell of
            dynamic routes like /books/[shop]/[book] */}
        <Suspense>
          <LocaleMenuItems />
        </Suspense>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
