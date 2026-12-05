import { getTranslations } from "next-intl/server";

/** Page title and lead for seller onboarding. */
export async function SellIntro() {
  const t = await getTranslations("Sell");
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl">
        {t("title")}
      </h1>
      <p className="max-w-2xl text-lg leading-relaxed text-night-ink">
        {t("lead")}
      </p>
    </div>
  );
}
