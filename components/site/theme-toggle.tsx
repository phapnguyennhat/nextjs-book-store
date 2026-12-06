"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

/** `className` sets the colours, so the toggle fits a dark header or a page surface. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("ThemeToggle");
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={t("label")}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "rounded-md p-2 transition-colors focus-visible:ring-3 focus-visible:outline-none",
        className,
      )}
    >
      {/* Icons swap by CSS, so the server render already matches the stored theme. */}
      <MoonIcon aria-hidden="true" className="size-4 dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden size-4 dark:block" />
    </button>
  );
}
