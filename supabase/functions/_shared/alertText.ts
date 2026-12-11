// Alert SMS text, copied from the prototype dictionary key `sosMsg` (en/am/om).
// Neutral wording only; never includes GPS unless she switched precise location on.
export const ALERT_PREFIX = {
  en: 'I need help. This is an automatic message. My area: ',
  am: 'እርዳታ እፈልጋለሁ። ይህ አውቶማቲክ መልእክት ነው። ያለሁበት አካባቢ፦ ',
  om: 'Gargaarsa nan barbaada. Kun ergaa ofumaan ergamedha. Naannoo koo: ',
} as const;

// REVIEW: native speaker. Put before the alert when she gave her name, so her trusted people know who it is from.
export const FROM_PREFIX = {
  en: 'From {name}: ',
  am: 'ከ{name}፦ ',
  om: '{name} irraa: ',
} as const;

export const SUBCITIES = [
  'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka',
] as const;

export function alertMessage(lang: 'en' | 'am' | 'om', subcity: string, location?: { lat: number; lng: number } | null, from?: string | null): string {
  const area = (SUBCITIES as readonly string[]).includes(subcity) ? subcity : 'Addis Ababa';
  let msg = (from ? FROM_PREFIX[lang].replace('{name}', from) : '') + ALERT_PREFIX[lang] + area;
  if (location && Number.isFinite(location.lat) && Number.isFinite(location.lng)) {
    msg += ` https://maps.google.com/?q=${location.lat.toFixed(5)},${location.lng.toFixed(5)}`;
  }
  return msg;
}
