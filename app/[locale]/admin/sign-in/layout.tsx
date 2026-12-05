import { AdminCentered } from "@/components/admin/admin-centered";

/** Admin sign-in: no storefront header, footer or console sidebar. */
export default function AdminSignInLayout({
  children,
}: LayoutProps<"/[locale]/admin/sign-in">) {
  return <AdminCentered>{children}</AdminCentered>;
}
