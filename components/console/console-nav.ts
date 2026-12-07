import type { LucideIcon } from "lucide-react";

import type { ConsoleSection } from "@/lib/console-metadata";

/** One sidebar link; the header breadcrumb names the current page from the same list. */
export type ConsoleNavItem = {
  href: string;
  key: ConsoleSection;
  icon: LucideIcon;
};
