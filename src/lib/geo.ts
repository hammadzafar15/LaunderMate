import type { Area } from "./types";

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Same rule as the database: no areas configured = everywhere is covered. */
export function inServiceArea(areas: Area[], lat: number | null, lng: number | null): boolean {
  if (lat == null || lng == null) return true;
  const active = areas.filter((a) => a.active);
  if (active.length === 0) return true;
  return active.some((a) => distanceKm(lat, lng, a.lat, a.lng) <= Number(a.radius_km));
}

/** Centre used when we know nothing about the customer (first service area, else Karachi). */
export function defaultCentre(areas: Area[]): { lat: number; lng: number } {
  const a = areas.find((x) => x.active);
  return a ? { lat: a.lat, lng: a.lng } : { lat: 24.8607, lng: 67.0011 };
}
