import {
  BookOpenIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  ShapesIcon,
  StoreIcon,
} from "lucide-react";

import type { ConsoleNavItem } from "@/components/console/console-nav";

export const ADMIN_NAV = [
  { href: "/admin/dashboard", key: "dashboard", icon: LayoutDashboardIcon },
  { href: "/admin/shops", key: "shops", icon: StoreIcon },
  { href: "/admin/books", key: "books", icon: BookOpenIcon },
  { href: "/admin/categories", key: "categories", icon: ShapesIcon },
  { href: "/admin/settings", key: "settings", icon: SettingsIcon },
] satisfies ConsoleNavItem[];
