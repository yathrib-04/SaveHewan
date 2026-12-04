// Hewan's deterministic pipeline, shared by the phone (instant danger card, local mode)
// and the `hewan` Edge Function. No AI in here.
import { detectDanger, INTENT_RULES } from './dangerRules.ts';

export type Intent = 'danger' | 'abuse' | 'proof' | 'where' | 'report' | 'person' | 'fallback';
export const ANSWER_INTENTS = ['abuse', 'proof', 'where', 'report', 'person'] as const;
export type ChipKey = 'abuse' | 'proof' | 'where' | 'report' | 'person' | 'finder' | 'safe' | 'alert' | 'c991' | 'c7711' | 'callback';

export interface HewanReply {
  intent: Intent;
  /** Vetted answer text, or null when the client should use its own dictionary for this intent. */
  text: string | null;
  chips: ChipKey[];
  scrubbed: boolean;
  danger: boolean;
}

/** Action chips for each intent. Every answer offers a person. */
export const CHIPS: Record<Intent, ChipKey[]> = {
  danger: ['alert', 'c991', 'c7711'],
  abuse: ['abuse', 'person'],
  proof: ['safe', 'person'],
  where: ['finder', 'person'],
  report: ['finder', 'person'],
  person: ['callback', 'c7711'],
  fallback: ['abuse', 'proof', 'where', 'report', 'person'],
};

/** Knowledge-table intent that holds the answer text for each reply intent. */
export const KNOWLEDGE_INTENT: Record<Intent, string> = {
  danger: 'danger', abuse: 'abuse_start', proof: 'proof', where: 'where', report: 'report', person: 'person', fallback: 'fallback',
};

const ALLOWED_CAPS = new Set(['I', 'Hewan', 'SaveHewan', 'OK', 'SOS', 'AI', 'USSD', 'SMS', 'Addis', 'Ababa', 'Ethiopia', 'Hawassa', 'Adama']);

/**
 * Hide personal data before anyone (server, AI) reads the message.
 * Phone numbers, emails, ID-like codes and capitalised names (Latin script) become placeholders.
 */
export function scrub(raw: string): { clean: string; scrubbed: boolean } {
  let s = raw;
  s = s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]');
  s = s.replace(/\+?\d[\d\s-]{6,}\d/g, (m) => (m.replace(/\D/g, '') === '991' || m.replace(/\D/g, '') === '7711' ? m : '[•••]'));
  s = s.replace(/\b[A-Za-z]{1,3}\d{5,}\b/g, '[id]');
  s = s.replace(/\b\d{5,}\b/g, '[•••]');
  // Capitalised words that are not the first word of a sentence -> [name]
  s = s.replace(/(^|[.!?]\s+|\s)([A-Z][a-z]{1,20})\b/g, (m, pre: string, word: string) => {
    const sentenceStart = pre === '' || /[.!?]\s+$/.test(pre);
    if (sentenceStart || ALLOWED_CAPS.has(word)) return m;
    return pre + '[name]';
  });
  return { clean: s, scrubbed: s !== raw };
}

/** Keyword intent. Danger always wins. */
export function classify(text: string): Intent {
  if (detectDanger(text)) return 'danger';
  const t = text.toLowerCase();
  const hit = ANSWER_INTENTS.find((k) => INTENT_RULES[k].some((w) => t.includes(w)));
  return hit ?? 'fallback';
}

/** Final guard on any text going back to the user: no numbers except 991 / 7711, no emails. */
export function filterOutput(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[•••]')
    .replace(/\+?\d[\d\s-]{2,}\d/g, (m) => { const d = m.replace(/\D/g, ''); return d === '991' || d === '7711' || d.length <= 3 ? m : '[•••]'; });
}

export function isLang(x: unknown): x is 'am' | 'om' | 'en' {
  return x === 'am' || x === 'om' || x === 'en';
}
