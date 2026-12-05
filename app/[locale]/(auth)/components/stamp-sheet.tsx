import { useTranslations } from "next-intl";

import { StoreStamp } from "@/components/site/store-stamp";

// Illustrative stores only (labelled on screen); replace with real verified stores.
const stores = [
  {
    code: "TH-0142",
    name: "Hiệu sách Gác Xép",
    genre: "literature",
    city: "Hà Nội",
    tone: "bg-teal text-white",
    verifiedOn: "03.2026",
  },
  {
    code: "TH-0207",
    name: "Sách Cũ Ngõ 12",
    genre: "secondhand",
    city: "Huế",
    tone: "bg-ember text-night",
    verifiedOn: null,
  },
  {
    code: "TH-0311",
    name: "Kệ Truyện Tranh",
    genre: "manga",
    city: "TP.HCM",
    tone: "bg-dusk text-white",
    verifiedOn: "08.2026",
  },
] as const;

export function StampSheet() {
  const t = useTranslations("Banner");
  return (
    <figure className="flex flex-col gap-4">
      <ul className="grid grid-cols-3 gap-3 sm:gap-5">
        {stores.map((store, i) => (
          <li key={store.code}>
            <StoreStamp
              {...store}
              genre={t(`genre.${store.genre}`)}
              postmark={t("postmark")}
              verifiedLabel={
                store.verifiedOn && t("verifiedOn", { date: store.verifiedOn })
              }
              delayMs={300 + i * 220}
            />
          </li>
        ))}
      </ul>
      <figcaption className="text-xs text-night-ink">{t("caption")}</figcaption>
    </figure>
  );
}
