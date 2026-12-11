// Validation for alert payloads (Edge Functions). Pure, so it is unit-testable.
import { SUBCITIES } from './alertText.ts';
import { validPhone } from './sms.ts';

export interface AlertContact { name: string; phone: string }
export interface ValidAlert { contacts: AlertContact[]; subcity: string; lang: 'am' | 'om' | 'en'; trigger: 'sos' | 'decoy' | 'timer'; location: { lat: number; lng: number } | null }

/** A real latitude/longitude, or null. */
export function parseLocation(v: unknown): { lat: number; lng: number } | null {
  const loc = v as { lat?: unknown; lng?: unknown } | null | undefined;
  return loc && typeof loc.lat === 'number' && typeof loc.lng === 'number' && Number.isFinite(loc.lat) && Number.isFinite(loc.lng)
    && Math.abs(loc.lat) <= 90 && Math.abs(loc.lng) <= 180 ? { lat: loc.lat, lng: loc.lng } : null;
}

export function parseAlert(b: unknown): ValidAlert | null {
  if (!b || typeof b !== 'object') return null;
  const o = b as Record<string, unknown>;
  const lang = o.lang === 'am' || o.lang === 'om' || o.lang === 'en' ? o.lang : null;
  const t = o.trigger ?? o.reason; // `reason` is the old name, still accepted
  const trigger = t === 'sos' || t === 'decoy' || t === 'timer' ? t : null;
  const subcity = typeof o.subcity === 'string' && (SUBCITIES as readonly string[]).includes(o.subcity) ? o.subcity : 'Addis Ababa';
  if (!lang || !trigger || !Array.isArray(o.contacts)) return null;
  const contacts = o.contacts
    .filter((c): c is AlertContact => !!c && typeof c === 'object' && validPhone((c as AlertContact).phone))
    .slice(0, 5)
    .map((c) => ({ name: String(c.name ?? '').slice(0, 40), phone: c.phone.trim() }));
  if (!contacts.length) return null;
  return { contacts, subcity, lang, trigger, location: parseLocation(o.location) };
}
