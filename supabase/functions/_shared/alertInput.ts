// Validation for alert payloads (Edge Functions). Pure, so it is unit-testable.
import { SUBCITIES, alertMessage } from './alertText.ts';
import { validPhone } from './sms.ts';

export interface AlertContact { name: string; phone: string }
/** from: her name as her trusted people know her, or null. Server SMS do not come from her number, so this says who needs help. */
export interface ValidAlert { contacts: AlertContact[]; subcity: string; lang: 'am' | 'om' | 'en'; trigger: 'sos' | 'decoy' | 'timer'; location: { lat: number; lng: number } | null; from: string | null; code: string | null }

/**
 * Her name for the alert: letters (any script, Ethiopic included), spaces, . ' - only, at most 30 characters.
 * No digits or links, so nobody can use our SMS sender to send other text to other people.
 */
export function parseSender(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.normalize('NFC').replace(/\s+/g, ' ').trim();
  return t.length >= 1 && t.length <= 30 && /^[\p{L}\p{M} .'-]+$/u.test(t) && /\p{L}/u.test(t) ? t : null;
}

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
  return { contacts, subcity, lang, trigger, location: parseLocation(o.location), from: parseSender(o.from), code: parseSender(o.code) };
}

/**
 * The SMS for a send-alert request. The silent alert's and the timer's sub-city is one she chose just now
 * ("Where are you now?", "Where are you going?"); the decoy's is only her usual area, so it is left out.
 */
export function alertBody(a: ValidAlert): string {
  return alertMessage(a.lang, a.subcity, a.location, a.from, a.code, a.trigger !== 'decoy');
}
