"use client";

import "@vietmap/vietmap-gl-js/dist/vietmap-gl.css";

import * as React from "react";
// VietMap's own SDK: its tiles are not plain Mapbox vector tiles, so stock maplibre-gl draws a blank map.
import * as vietmapgl from "@vietmap/vietmap-gl-js/dist/vietmap-gl.js";
import { useTranslations } from "next-intl";

// VietMap's "public tile" key: made for browsers, so lock it to your domains in the VietMap console.
// The search key is a different one and stays on the backend.
export const TILEMAP_KEY = process.env.NEXT_PUBLIC_VIETMAP_TILEMAP_KEY;
const STYLE = `https://maps.vietmap.vn/maps/styles/tm/style.json?apikey=${TILEMAP_KEY}`;
const HO_CHI_MINH: [number, number] = [106.7009, 10.7769]; // [lng, lat]

export type MapPoint = { lat: number; lng: number };

/** Vector map with one draggable pin: click the map or drag the pin to choose a spot. */
export function AddressMap({
  point,
  onPick,
}: {
  point: MapPoint | null;
  onPick: (point: MapPoint) => void;
}) {
  const t = useTranslations("Address.map");
  const container = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<vietmapgl.Map | null>(null);
  const marker = React.useRef<vietmapgl.Marker | null>(null);
  const onPickRef = React.useRef(onPick);
  const initial = React.useRef(point);

  React.useEffect(() => {
    onPickRef.current = onPick;
  });

  React.useEffect(() => {
    if (!container.current || !TILEMAP_KEY) return;
    const start = initial.current;
    const m = new vietmapgl.Map({
      container: container.current,
      style: STYLE,
      center: start ? [start.lng, start.lat] : HO_CHI_MINH,
      zoom: start ? 16 : 12,
    });
    m.addControl(new vietmapgl.NavigationControl({ showCompass: false }));
    const pin = new vietmapgl.Marker({ draggable: true });
    if (start) pin.setLngLat([start.lng, start.lat]).addTo(m);
    pin.on("dragend", () => {
      const { lat, lng } = pin.getLngLat();
      onPickRef.current({ lat, lng });
    });
    m.on("click", (e) => onPickRef.current({ lat: e.lngLat.lat, lng: e.lngLat.lng }));
    map.current = m;
    marker.current = pin;
    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  // follow the chosen point (a search result, or the pin just moved)
  React.useEffect(() => {
    const m = map.current;
    const pin = marker.current;
    if (!m || !pin || !point) return;
    pin.setLngLat([point.lng, point.lat]).addTo(m);
    m.easeTo({ center: [point.lng, point.lat], zoom: Math.max(m.getZoom(), 16) });
  }, [point]);

  if (!TILEMAP_KEY)
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        {t("noKey")}
      </div>
    );

  return (
    <div
      ref={container}
      role="application"
      aria-label={t("label")}
      className="h-64 overflow-hidden rounded-lg border sm:h-80"
    />
  );
}
