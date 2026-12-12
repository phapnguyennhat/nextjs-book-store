"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MapPinCheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Skeleton } from "@/components/ui/skeleton";
import { errorText } from "@/lib/api/error-text";
import {
  getPlace,
  reverseGeocode,
  type GeoSuggestion,
} from "@/lib/api/address";
import type { AddressLocation } from "@/lib/validations/address";

import type { MapPoint } from "./address-map";
import { AddressSearch } from "./address-search";

// the map SDK needs the browser (WebGL), so it never renders on the server
const AddressMap = dynamic(
  () => import("./address-map").then((m) => m.AddressMap),
  { ssr: false, loading: () => <Skeleton className="h-64 rounded-lg sm:h-80" /> },
);

/** Choose a place by searching an address or by clicking/dragging on the map; both end in one address + coordinates. */
export function LocationPicker({
  value,
  onChange,
}: {
  value: AddressLocation | undefined;
  onChange: (location: AddressLocation) => void;
}) {
  const t = useTranslations("Address.search");
  const te = useTranslations("Errors");
  const locale = useLocale();
  const [busy, setBusy] = React.useState(false);

  async function resolve(lookup: () => Promise<AddressLocation>) {
    setBusy(true);
    try {
      onChange(await lookup());
    } catch (error) {
      toast.error(errorText(error, te));
    } finally {
      setBusy(false);
    }
  }

  const pickSuggestion = (s: GeoSuggestion) =>
    resolve(async () => {
      const place = await getPlace(s.refId, locale);
      return { address: place.display, lat: place.lat, lng: place.lng };
    });

  // keep the exact spot the user chose; the text is the nearest address VietMap knows there
  const pickOnMap = ({ lat, lng }: MapPoint) =>
    resolve(async () => ({
      address: (await reverseGeocode(lat, lng, locale)).display,
      lat,
      lng,
    }));

  const point = value ? { lat: value.lat, lng: value.lng } : null;

  return (
    <div className="flex flex-col gap-3">
      <AddressSearch focus={point} disabled={busy} onSelect={pickSuggestion} />
      <AddressMap point={point} onPick={pickOnMap} />
      <p className="text-xs text-muted-foreground">{t("mapHint")}</p>
      {value && (
        <p className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-sm" aria-live="polite">
          <MapPinCheckIcon className="mt-0.5 size-4 shrink-0 text-teal" />
          {value.address}
        </p>
      )}
    </div>
  );
}
