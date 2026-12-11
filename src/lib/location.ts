// Her position from the phone, for alerts only. Nothing here stores it: each caller decides where it goes.
import type { GeoPoint } from './backend/index.ts';

export type LocPermission = 'granted' | 'denied' | 'prompt' | 'unknown';

/** A position we can trust enough to put in a map link. */
export function validPoint(p: unknown): p is GeoPoint {
  const o = p as GeoPoint | null | undefined;
  return !!o && Number.isFinite(o.lat) && Number.isFinite(o.lng) && Math.abs(o.lat) <= 90 && Math.abs(o.lng) <= 180;
}

/** Her real position (GPS where available). If she has not allowed location yet, the browser asks her first. */
export function getLocation(timeout = 15000): Promise<GeoPoint | null> {
  return new Promise((res) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => res(null),
      { enableHighAccuracy: true, timeout, maximumAge: 30000 },
    );
  });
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
