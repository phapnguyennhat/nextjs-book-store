import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { routing } from "@/i18n/routing";

import { ChangePasswordForm } from "./components/change-password-form";
import { DeleteAccount } from "./components/delete-account";
import { ProfileDetails } from "./components/profile-details";
import { ProfileHeader } from "./components/profile-header";

type Locale = (typeof routing.locales)[number];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/profile">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Profile",
  });
  return { title: t("metaTitle") };
}

export default async function ProfilePage({
  params,
}: PageProps<"/[locale]/profile">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <ProfileHeader />
      <ProfileDetails />
      <ChangePasswordForm />
      <DeleteAccount />
    </>
  );
}
