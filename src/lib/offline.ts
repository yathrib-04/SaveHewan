import { useSyncExternalStore } from 'react';

/** True when the browser says it has a network. Offline features must also cope with a "true" that lies. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (f) => { window.addEventListener('online', f); window.addEventListener('offline', f); return () => { window.removeEventListener('online', f); window.removeEventListener('offline', f); }; },
    () => navigator.onLine,
    () => true,
  );
}

/**
 * A prepared SMS to her trusted people, for when there is no internet. It goes over the normal phone
 * network (no data). iPhone wants "&body=" after the numbers, other phones "?body=".
 */
export function smsHref(phones: string[], body: string, ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  const to = phones.map((p) => p.replace(/[^\d+]/g, '')).filter((p) => p.replace(/\D/g, '').length >= 6).join(',');
  const sep = /iPhone|iPad|iPod/.test(ua) ? '&' : '?';
  return `sms:${to}${sep}body=${encodeURIComponent(body)}`;
}
