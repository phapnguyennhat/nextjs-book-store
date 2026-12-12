import { api } from "./client";

/** Mirrors AddressResponse from the backend. */
export type Address = {
  id: number;
  recipientName: string;
  phone: string;
  /** Full text from the map search. */
  address: string;
  /** Flat, floor, gate code: what the map can't know. */
  detail: string | null;
  lat: number;
  lng: number;
  isDefault: boolean;
};

/** Mirrors AddressRequest. */
export type AddressRequest = {
  recipientName: string;
  phone: string;
  address: string;
  detail: string | null;
  lat: number;
  lng: number;
  makeDefault: boolean;
};

/** One search suggestion; refId goes to getPlace for its coordinates. */
export type GeoSuggestion = {
  refId: string;
  name: string;
  address: string;
  display: string;
};

export type GeoPlace = { display: string; lat: number; lng: number };

const BASE = "/api/addresses";

export const listAddresses = (locale: string) =>
  api<Address[]>(BASE, { locale });

export const createAddress = (body: AddressRequest, locale: string) =>
  api<Address>(BASE, { method: "POST", body, locale });

export const updateAddress = (
  id: number,
  body: AddressRequest,
  locale: string,
) => api<Address>(`${BASE}/${id}`, { method: "PUT", body, locale });

export const setDefaultAddress = (id: number, locale: string) =>
  api<Address>(`${BASE}/${id}/default`, { method: "PUT", locale });

export const deleteAddress = (id: number, locale: string) =>
  api<void>(`${BASE}/${id}`, { method: "DELETE", locale });

// VietMap search, proxied by the backend so its API key never reaches the browser.

export function searchPlaces(
  text: string,
  focus: { lat: number; lng: number } | null,
  locale: string,
) {
  const query = new URLSearchParams({ text });
  if (focus) {
    query.set("focusLat", String(focus.lat));
    query.set("focusLng", String(focus.lng));
  }
  return api<GeoSuggestion[]>(`/api/geo/autocomplete?${query}`, { locale });
}

export const getPlace = (refId: string, locale: string) =>
  api<GeoPlace>(`/api/geo/place?${new URLSearchParams({ refId })}`, { locale });

export const reverseGeocode = (lat: number, lng: number, locale: string) =>
  api<GeoPlace>(`/api/geo/reverse?lat=${lat}&lng=${lng}`, { locale });
