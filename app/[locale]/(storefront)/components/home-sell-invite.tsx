import { getTranslations } from "next-intl/server";

import { StoreStamp } from "@/components/auth/stamp-sheet";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { gutter } from "../lib/gutter";

/** Seller invitation: a blank stamp waiting for its postmark. */
export async function HomeSellInvite() {
  const t = await getTranslations("Home");

  return (
    <section aria-labelledby="sell" className={cn(gutter, "py-12 lg:py-16")}>
      <div className="grid items-center gap-10 sm:grid-cols-[minmax(0,13rem)_1fr] lg:grid-cols-[minmax(0,15rem)_1fr] lg:gap-16">
        {/* hairline outline (applied after the mask) so the perforated moon edge reads on light paper */}
        <div className="w-40 -rotate-3 [filter:drop-shadow(0_0_0.6px_var(--input))_drop-shadow(0_0_0.6px_var(--input))] sm:w-full">
          <StoreStamp
            code="TH-????"
            name={t("sellStampName")}
            genre={t("sellStampGenre")}
            city={t("sellStampCity")}
            tone="bg-night text-crescent"
            verifiedOn={null}
            postmark=""
            delayMs={0}
          />
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2
              id="sell"
              className="text-3xl font-extrabold tracking-tight text-balance"
            >
              {t("sellTitle")}
            </h2>
            <p className="max-w-xl leading-relaxed text-muted-foreground">
              {t("sellLead")}
            </p>
          </div>
          <ol className="grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
            {(["register", "kyc", "review"] as const).map((step) => (
              <li key={step} className="flex flex-col gap-1">
                <span className="font-semibold">
                  {t(`sellSteps.${step}.title`)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {t(`sellSteps.${step}.body`)}
                </span>
              </li>
            ))}
          </ol>
          <Link
            href="/sell"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-fit",
            )}
          >
            {t("sellCta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
