import {
  BookOpenIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  StoreIcon,
} from "lucide-react";

/** Sidebar sections; the header breadcrumb names the current page from the same list. */
export const ADMIN_NAV = [
  { href: "/admin/dashboard", key: "dashboard", icon: LayoutDashboardIcon },
  { href: "/admin/shops", key: "shops", icon: StoreIcon },
  { href: "/admin/books", key: "books", icon: BookOpenIcon },
  { href: "/admin/settings", key: "settings", icon: SettingsIcon },
] as const;
