import { useSyncExternalStore } from 'react';

/** True when the browser says it has a network. Offline features must also cope with a "true" that lies. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (f) => { window.addEventListener('online', f); window.addEventListener('offline', f); return () => { window.removeEventListener('online', f); window.removeEventListener('offline', f); }; },
    () => navigator.onLine,
    () => true,
  );
}

// The alert message lives in _shared/alertText.ts, so the server's decoy and timer alerts say exactly the same.
export { alertSmsPrefix, alertSmsText, mapLink, type AlertTexts } from '../../supabase/functions/_shared/alertText.ts';

/**
 * A prepared SMS to her trusted people, sent from her own SMS app over the normal phone network
 * (no data, no server). iPhone wants "&body=" after the numbers, other phones "?body=".
 */
export function smsHref(phones: string[], body: string, ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  const to = phones.map((p) => p.replace(/[^\d+]/g, '')).filter((p) => p.replace(/\D/g, '').length >= 6).join(',');
  const sep = /iPhone|iPad|iPod/.test(ua) ? '&' : '?';
  return `sms:${to}${sep}body=${encodeURIComponent(body)}`;
}
