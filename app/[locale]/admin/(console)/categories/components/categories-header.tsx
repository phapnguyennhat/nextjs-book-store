import { useTranslations } from "next-intl";

/** Page title and one-line description. */
export function CategoriesHeader() {
  const t = useTranslations("AdminCategories");
  return (
    <header>
      <h1 className="text-3xl font-extrabold tracking-tight">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("description")}</p>
    </header>
  );
}
