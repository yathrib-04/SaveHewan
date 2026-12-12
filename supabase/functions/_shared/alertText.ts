// One alert message for every alert: the silent alert SMS she sends from her own phone, and the decoy
// and safety timer alerts the server sends. The app and the Edge Functions both build it from here.
// Browser-safe: no Deno, no npm imports.

type Lang = 'en' | 'am' | 'om';

// REVIEW: native speaker. Her trusted people read these. {area} is a sub-city; the map link follows `located`.
// The only number in them is the real police number, 991.
export const ALERT_SMS = {
  /** Her phone found where she is: the map link says it, so no sub-city that could be out of date. */
  located: { en: "I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer. My location on Google Maps:", am: "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል። ያለሁበት ቦታ (Google Maps)፦", om: "Balaa keessan jira, amma gargaarsa nan barbaada. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a. Bakki ani jiru (Google Maps):" },
  /** She chose the sub-city just now (alert screen, or "Where are you going?" for the timer). */
  near: { en: "I am in danger and need help now. I am near {area}. Please come, or call the police on 991. Do not call me, it may not be safe to answer.", am: "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። {area} አካባቢ ነኝ። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል።", om: "Balaa keessan jira, amma gargaarsa nan barbaada. Naannoo {area} nan jira. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a." },
  /** Only her usual area from setup is known: said as such, because she may be elsewhere. */
  usual: { en: "I am in danger and need help now. My usual area is {area}. Please come, or call the police on 991. Do not call me, it may not be safe to answer.", am: "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። ብዙ ጊዜ የምገኘው {area} አካባቢ ነው። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል።", om: "Balaa keessan jira, amma gargaarsa nan barbaada. Naannoon ani yeroo baay'ee itti argamu {area} dha. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a." },
  /** Her nickname alone, exactly as she wrote it (no "This is"). */
  name: { en: "{name}.", am: "{name}።", om: "{name}." },
  /** The code word she agreed on with them, alone: never labelled as a code word. */
  code: { en: "{word}.", am: "{word}።", om: "{word}." },
} as const;

export const SUBCITIES = [
  'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka',
] as const;

export interface AlertTexts { located: string; near: string; usual: string; from?: string; code?: string }

export function alertTexts(lang: Lang): AlertTexts {
  return { located: ALERT_SMS.located[lang], near: ALERT_SMS.near[lang], usual: ALERT_SMS.usual[lang], from: ALERT_SMS.name[lang], code: ALERT_SMS.code[lang] };
}

type Point = { lat: number; lng: number };
const validPoint = (p: unknown): p is Point => {
  const o = p as Point | null | undefined;
  return !!o && Number.isFinite(o.lat) && Number.isFinite(o.lng) && Math.abs(o.lat) <= 90 && Math.abs(o.lng) <= 180;
};

export function mapLink(p: Point): string {
  return `https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
}

const capitalise = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * How the message starts: the code word first (alone, never labelled), which a scammer cannot know,
 * then her nickname exactly as she wrote it, so it reads as a message from her.
 */
export function alertSmsPrefix(t: Pick<AlertTexts, 'from' | 'code'>, name?: string | null, codeWord?: string | null): string {
  return (codeWord?.trim() && t.code ? t.code.replace('{word}', capitalise(codeWord.trim())) + ' ' : '')
    + (name?.trim() && t.from ? t.from.replace('{name}', name.trim()) + ' ' : '');
}

/** The whole message. With a position: the map link, no sub-city. Without: the sub-city, said honestly. */
export function alertSmsText(t: AlertTexts, area: string, loc?: Point | null, areaPicked = false, name?: string | null, codeWord?: string | null): string {
  const from = alertSmsPrefix(t, name, codeWord);
  if (validPoint(loc)) return `${from}${t.located} ${mapLink(loc)}`;
  return from + (areaPicked ? t.near : t.usual).replace('{area}', area.trim() || 'Addis Ababa');
}

/**
 * The server's alert (decoy, safety timer): the same message as her own SMS. Only known sub-cities are used.
 * areaPicked: the timer's sub-city is where she said she was going; the decoy's is her usual area.
 */
export function alertMessage(lang: Lang, subcity: string, location?: Point | null, from?: string | null, code?: string | null, areaPicked = false): string {
  const area = (SUBCITIES as readonly string[]).includes(subcity) ? subcity : 'Addis Ababa';
  return alertSmsText(alertTexts(lang), area, location, areaPicked, from, code);
}
