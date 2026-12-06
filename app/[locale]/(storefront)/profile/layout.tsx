import { AccountNav } from "./components/account-nav";
import { ProfileGuard } from "./components/profile-guard";

/** Account area: section nav beside the page (above it on phones); signed-in only. */
export default function ProfileLayout({
  children,
}: LayoutProps<"/[locale]/profile">) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 lg:px-16 lg:py-16">
      <ProfileGuard />
      <AccountNav />
      <div className="flex min-w-0 flex-col gap-6 md:border-l md:pl-10">{children}</div>
    </div>
  );
}
