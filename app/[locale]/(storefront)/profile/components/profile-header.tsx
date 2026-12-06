import { useTranslations } from "next-intl";

export function ProfileHeader() {
  const t = useTranslations("Profile");
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
      <p className="text-muted-foreground">{t("lead")}</p>
    </header>
  );
}
