import { useTranslations } from "next-intl";

export function ShopProfileHeader() {
  const t = useTranslations();
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {t("Console.nav.profile")}
      </h1>
      <p className="text-muted-foreground">{t("Seller.profile.lead")}</p>
    </header>
  );
}
