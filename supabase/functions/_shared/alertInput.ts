// Validation for alert payloads (Edge Functions). Pure, so it is unit-testable.
import { SUBCITIES } from './alertText.ts';
import { validPhone } from './sms.ts';

export interface AlertContact { name: string; phone: string }
export interface ValidAlert { contacts: AlertContact[]; subcity: string; lang: 'am' | 'om' | 'en'; reason: 'sos' | 'decoy' | 'timer'; location: { lat: number; lng: number } | null }

export function parseAlert(b: unknown): ValidAlert | null {
  if (!b || typeof b !== 'object') return null;
  const o = b as Record<string, unknown>;
  const lang = o.lang === 'am' || o.lang === 'om' || o.lang === 'en' ? o.lang : null;
  const reason = o.reason === 'sos' || o.reason === 'decoy' || o.reason === 'timer' ? o.reason : null;
  const subcity = typeof o.subcity === 'string' && (SUBCITIES as readonly string[]).includes(o.subcity) ? o.subcity : 'Addis Ababa';
  if (!lang || !reason || !Array.isArray(o.contacts)) return null;
  const contacts = o.contacts
    .filter((c): c is AlertContact => !!c && typeof c === 'object' && validPhone((c as AlertContact).phone))
    .slice(0, 5)
    .map((c) => ({ name: String(c.name ?? '').slice(0, 40), phone: c.phone.trim() }));
  if (!contacts.length) return null;
  const loc = o.location as { lat?: unknown; lng?: unknown } | null | undefined;
  const location = loc && typeof loc.lat === 'number' && typeof loc.lng === 'number' && Math.abs(loc.lat) <= 90 && Math.abs(loc.lng) <= 180 ? { lat: loc.lat, lng: loc.lng } : null;
  return { contacts, subcity, lang, reason, location };
}
