import { useSyncExternalStore } from 'react';
import { validPoint } from './location.ts';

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

/** The three silent alert messages, in her language. */
export interface AlertTexts {
  /** Her phone found where she is: the map link says it, so no sub-city that could be out of date. */
  located: string;
  /** "{name}.": her nickname alone. Used only when she gave one. */
  from?: string;
  /** "{word}.": the code word alone, never labelled as one. Used only when she set one. */
  code?: string;
  /** She chose the sub-city on the alert screen just now: "I am near {area}". */
  near: string;
  /** Only her usual area from setup is known: the message says so honestly. */
  usual: string;
}

/**
 * The silent alert SMS text. Her current position (a map link) when the phone found it; otherwise
 * the sub-city, worded as where she is only if she picked it just now. Goes only into her own SMS.
 */
const capitalise = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * How her SMS starts: the code word she agreed on with them first (alone, never labelled), which a
 * scammer cannot know, then her nickname exactly as she wrote it, so it reads as a message from her.
 */
export function alertSmsPrefix(t: Pick<AlertTexts, 'from' | 'code'>, name?: string, codeWord?: string): string {
  return (codeWord?.trim() && t.code ? t.code.replace('{word}', capitalise(codeWord.trim())) + ' ' : '')
    + (name?.trim() && t.from ? t.from.replace('{name}', name.trim()) + ' ' : '');
}

export function alertSmsText(t: AlertTexts, area: string, loc?: { lat: number; lng: number } | null, areaPicked = false, name?: string, codeWord?: string): string {
  const from = alertSmsPrefix(t, name, codeWord);
  if (validPoint(loc)) return `${from}${t.located} ${mapLink(loc)}`;
  return from + (areaPicked ? t.near : t.usual).replace('{area}', area.trim() || 'Addis Ababa');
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
