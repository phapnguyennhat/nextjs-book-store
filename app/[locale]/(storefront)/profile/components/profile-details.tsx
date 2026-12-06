"use client";

import { useTranslations } from "next-intl";

import { useSession } from "@/hooks/use-session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

import { ProfileDetailsForm } from "./profile-details-form";

/** Personal details card; the form mounts once the session is known, so its defaults are the saved values. */
export function ProfileDetails() {
  const t = useTranslations("Profile");
  const { user } = useSession();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold">
          {t("details.title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {user ? (
          // keyed: another account signing in gets a fresh form
          <ProfileDetailsForm key={user.id} account={user} />
        ) : (
          <div className="flex justify-center py-12">
            <Spinner className="size-6" aria-label={t("loading")} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
