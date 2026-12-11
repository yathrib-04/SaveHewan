import { useSyncExternalStore } from 'react';

/** True when the browser says it has a network. Offline features must also cope with a "true" that lies. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (f) => { window.addEventListener('online', f); window.addEventListener('offline', f); return () => { window.removeEventListener('online', f); window.removeEventListener('offline', f); }; },
    () => navigator.onLine,
    () => true,
  );
}

/** A map link for an SMS: 5 decimals is about 1 metre. */
export function mapLink(p: { lat: number; lng: number }): string {
  return `https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
}

/**
 * The silent alert SMS text: her template with {area} filled in, plus a map link to her exact location
 * when she allowed it. The location only ever goes into this SMS, never to our server.
 */
export function alertSmsText(template: string, area: string, loc?: { lat: number; lng: number } | null): string {
  const msg = template.replace('{area}', area.trim() || 'Addis Ababa');
  const ok = loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) && Math.abs(loc.lat) <= 90 && Math.abs(loc.lng) <= 180;
  return ok ? `${msg} ${mapLink(loc)}` : msg;
}

/**
 * A prepared SMS to her trusted people, sent from her own SMS app over the normal phone network
 * (no data, no server). iPhone wants "&body=" after the numbers, other phones "?body=".
 */
export function smsHref(phones: string[], body: string, ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  const to = phones.map((p) => p.replace(/[^\d+]/g, '')).filter((p) => p.replace(/\D/g, '').length >= 6).join(',');
  const sep = /iPhone|iPad|iPod/.test(ua) ? '&' : '?';
  return `sms:${to}${sep}body=${encodeURIComponent(body)}`;
}
