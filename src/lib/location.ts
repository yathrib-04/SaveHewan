// Her position from the phone, for alerts only. Nothing here stores it: each caller decides where it goes.
import type { GeoPoint } from './backend/index.ts';

export type LocPermission = 'granted' | 'denied' | 'prompt' | 'unknown';

/** A position we can trust enough to put in a map link. */
export function validPoint(p: unknown): p is GeoPoint {
  const o = p as GeoPoint | null | undefined;
  return !!o && Number.isFinite(o.lat) && Number.isFinite(o.lng) && Math.abs(o.lat) <= 90 && Math.abs(o.lng) <= 180;
}

/** One attempt. Resolves the error code on failure (1 = permission denied). */
function attempt(opts: PositionOptions): Promise<GeoPoint | number> {
  return new Promise((res) => {
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => res(e.code),
      opts,
    );
  });
}

/**
 * Her real position. If she has not allowed location yet, the browser asks her first.
 * First GPS (phones); if that fails, once more with the browser's rougher Wi-Fi/network position,
 * which is what laptops have. Never an IP lookup: too rough for a sub-city, and it would tell a third party.
 */
export async function getLocation(timeout = 15000): Promise<GeoPoint | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return null;
  const precise = await attempt({ enableHighAccuracy: true, timeout: Math.min(timeout, 8000), maximumAge: 30000 });
  if (typeof precise !== 'number') return precise;
  if (precise === 1) return null; // she said no: do not ask again
  const rough = await attempt({ enableHighAccuracy: false, timeout, maximumAge: 10 * 60 * 1000 });
  return typeof rough === 'number' ? null : rough;
}

/**
 * A position within about 2 seconds, for alerts that must not wait on a slow GPS (indoors it can take
 * 10+ seconds): a recent GPS fix if the phone has one, else a fresh one if it comes within `ms`,
 * else the rougher network position if it comes at once. Null rather than a long wait.
 */
export async function getQuickLocation(ms = 1500): Promise<GeoPoint | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return null;
  const gps = await attempt({ enableHighAccuracy: true, timeout: ms, maximumAge: 2 * 60 * 1000 });
  if (typeof gps !== 'number') return gps;
  if (gps === 1) return null; // she said no: do not ask again
  const rough = await attempt({ enableHighAccuracy: false, timeout: 700, maximumAge: 10 * 60 * 1000 });
  return typeof rough === 'number' ? null : rough;
}

/** getQuickLocation, but only if she already allowed location: never a prompt (decoy, timer firing). */
export async function getQuickLocationSilently(ms = 1500): Promise<GeoPoint | null> {
  return (await locationPermission()) === 'granted' ? getQuickLocation(ms) : null;
}

/** Whether this site may read her location. 'unknown' when the browser cannot tell without asking. */
export async function locationPermission(): Promise<LocPermission> {
  try {
    if (typeof navigator === 'undefined' || !navigator.geolocation || !navigator.permissions) return 'unknown';
    const st = await navigator.permissions.query({ name: 'geolocation' });
    return st.state;
  } catch {
    return 'unknown';
  }
}

/**
 * Her position only if she has already allowed it, so the browser never shows a prompt.
 * Used where a prompt would be dangerous: the decoy code opens in front of the person forcing her.
 */
export async function getLocationSilently(timeout = 8000): Promise<GeoPoint | null> {
  return (await locationPermission()) === 'granted' ? getLocation(timeout) : null;
}

/** Follows her position while the app is open. Returns a function that stops it. */
export function watchLocation(cb: (p: GeoPoint) => void): () => void {
  if (typeof navigator === 'undefined' || !navigator.geolocation) return () => {};
  const id = navigator.geolocation.watchPosition(
    (p) => cb({ lat: p.coords.latitude, lng: p.coords.longitude }),
    () => {},
    { enableHighAccuracy: true, maximumAge: 30000 },
  );
  return () => navigator.geolocation.clearWatch(id);
}

/** Rough distance in metres, enough to skip sending a position that has barely changed. */
export function metresBetween(a: GeoPoint, b: GeoPoint): number {
  const r = Math.PI / 180;
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.sqrt(x * x + y * y) * 6371000;
}
