// Hewan's deterministic safety code, shared by the phone and the `hewan` Edge Function.
// No AI in here. Pipeline for every free-text message, in this order:
//   1. crisis check (keywords.ts), on the phone AND again on the server, before any AI call
//   2. hide personal details (scrub)
//   3. the AI writes a reply (server only)
//   4. check the reply (cleanReply): no numbers except 991 / 7711, short, never empty
//   5. action chips: always "Talk to a person", plus one that fits the topic
import { detectCrisis, isCrisis, topicOf, type Crisis } from './keywords.ts';

export { detectCrisis, isCrisis, type Crisis };

/** Topics with vetted, pre-written answers (the starter chips). These never go to the AI. */
export type Intent = 'danger' | 'abuse' | 'proof' | 'where' | 'report' | 'person' | 'online' | 'assault' | 'rebuild' | 'fallback';
export type ChipKey = 'abuse' | 'proof' | 'where' | 'report' | 'person' | 'online' | 'assault' | 'rebuild' | 'finder' | 'finderWork' | 'safe' | 'alert' | 'c991' | 'c7711' | 'callback';

/** Action chips under each vetted answer. Every answer offers a person. */
export const CHIPS: Record<Intent, ChipKey[]> = {
  danger: ['alert', 'c991', 'c7711'],
  abuse: ['abuse', 'person'],
  proof: ['safe', 'person'],
  where: ['finder', 'person'],
  report: ['finder', 'person'],
  person: ['callback', 'c7711'],
  online: ['safe', 'person'],
  assault: ['finder', 'person'],
  /** Long-term help points to Work and money support in Find a safe place. */
  rebuild: ['finderWork', 'person'],
  fallback: ['abuse', 'proof', 'where', 'report', 'online', 'assault', 'rebuild', 'person'],
};
/** Under the self-harm support card. */
export const SUPPORT_CHIPS: ChipKey[] = ['person', 'c7711'];

/** One turn of the current conversation. The phone holds it in memory only; nothing is stored. */
export interface Turn { role: 'user' | 'model'; text: string }

export type HewanReply =
  /** The AI answered. `text` has already passed cleanReply on the server. */
  | { kind: 'ai'; text: string; chips: ChipKey[]; scrubbed: boolean }
  /** The server's own crisis check matched. No AI call was made. */
  | { kind: 'crisis'; crisis: Crisis }
  /** No AI available (key not set, or local demo mode). */
  | { kind: 'offline' }
  /** The AI failed, timed out, or gave an empty or unsafe answer. Show the safe fallback. */
  | { kind: 'error' }
  /** Too many messages in a short time. */
  | { kind: 'rate' };

export const MAX_TURNS = 12;
export const MAX_CHARS = 600;
export const MAX_WORDS = 130; // the instruction asks for ~120; this is the hard cut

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

/** Guard on any text going back to the user: no numbers except 991 / 7711, no emails, no links. */
export function filterOutput(text: string): string {
  return text
    .replace(/https?:\/\/\S+|www\.\S+/gi, '[•••]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[•••]')
    .replace(/\+?\d[\d\s-]{2,}\d/g, (m) => { const d = m.replace(/\D/g, ''); return d === '991' || d === '7711' || d.length <= 3 ? m : '[•••]'; });
}

/**
 * Final check before an AI reply is shown: filter numbers and links, strip markdown emphasis,
 * and cut it at a sentence end if it is too long. Returns '' when nothing usable is left.
 */
export function cleanReply(raw: string, maxWords = MAX_WORDS): string {
  let t = filterOutput(raw).replace(/\*\*|__|#{1,6}\s/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const words = t.split(/\s+/);
  if (words.length > maxWords) {
    const cut = words.slice(0, maxWords).join(' ');
    const end = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('።'), cut.lastIndexOf('!'), cut.lastIndexOf('?'), cut.lastIndexOf('\n'));
    t = (end > cut.length / 2 ? cut.slice(0, end + 1) : cut + '…').trim();
  }
  return /[\p{L}]/u.test(t) ? t : '';
}

/** Chips under an AI reply: "Talk to a person" first, plus the one that fits the message. */
export function chipsFor(userText: string): ChipKey[] {
  const topic = topicOf(userText);
  const extra: ChipKey = topic === 'proof' ? 'safe' : topic === 'where' || topic === 'report' ? 'finder' : topic === 'abuse' ? 'alert' : topic === 'rebuild' ? 'finderWork' : 'safe';
  return ['person', extra];
}

/** Validates the conversation sent by the phone. Returns null if it is not well-formed. */
export function parseTurns(x: unknown): Turn[] | null {
  if (!Array.isArray(x) || x.length === 0 || x.length > MAX_TURNS) return null;
  const turns: Turn[] = [];
  for (const t of x) {
    if (!t || typeof t !== 'object') return null;
    const { role, text } = t as Record<string, unknown>;
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string' || !text.trim()) return null;
    turns.push({ role, text: text.slice(0, MAX_CHARS) });
  }
  return turns[turns.length - 1].role === 'user' ? turns : null;
}

export function isLang(x: unknown): x is 'am' | 'om' | 'en' {
  return x === 'am' || x === 'om' || x === 'en';
}
