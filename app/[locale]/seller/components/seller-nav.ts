import {
  BookOpenIcon,
  LayoutDashboardIcon,
  PackageIcon,
  StoreIcon,
} from "lucide-react";

import type { ConsoleNavItem } from "@/components/console/console-nav";

export const SELLER_NAV = [
  { href: "/seller/dashboard", key: "dashboard", icon: LayoutDashboardIcon },
  { href: "/seller/orders", key: "orders", icon: PackageIcon },
  { href: "/seller/books", key: "books", icon: BookOpenIcon },
  { href: "/seller/profile", key: "profile", icon: StoreIcon },
] satisfies ConsoleNavItem[];
