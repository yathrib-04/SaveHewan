import type { Strings } from '../../lib/i18n/index.ts';
import { ABUSE_TYPES } from '../../../supabase/functions/_shared/taxonomy.ts';

/**
 * The 8 forms of abuse from the organisers' training deck, in their order. Used by My story,
 * Hewan's "Is this abuse?", the USSD menu (same order, 1-8) and the insights dashboard.
 * 'online' is digital abuse (the key is kept so stories saved before still open).
 * Femicide is not a choice: a threat to kill is caught by the crisis check instead.
 */
export const TYPE_KEYS = ABUSE_TYPES;
export type TypeKey = (typeof TYPE_KEYS)[number];
export const isTypeKey = (k: unknown): k is TypeKey => typeof k === 'string' && (TYPE_KEYS as readonly string[]).includes(k);

/** Short hint shown under a choice, where the deck gives one. */
export const TYPE_HINT: Partial<Record<TypeKey, keyof Strings>> = { emotional: 'hEmotional', economic: 'hEconomic', harmful: 'hHarmful', online: 'hOnline' };

export const WHEN_KEYS = ['today', 'week', 'month', 'earlier'] as const;

/** "Where did it happen?": private spaces, digital spaces, the world of work. */
export const PLACE_KEYS = ['home', 'online', 'work', 'other'] as const;
export type PlaceKey = (typeof PLACE_KEYS)[number];
export const PLACE_LABEL: Record<PlaceKey, keyof Strings> = { home: 'pHome', online: 'pOnline', work: 'pWork', other: 'pOther' };

export function typeLabel(s: Strings, k: string): string {
  const v = s[('t' + k[0].toUpperCase() + k.slice(1)) as keyof Strings] ?? k;
  return v.charAt(0).toUpperCase() + v.slice(1);
}

export interface StoryLike { types: string[]; when: string | null; place?: string | null; area: string; words: string; voiceSec: number }

/** The rows a story is shown as, on her phone and on the counsellor's screen. */
export function storyRows(s: Strings, st: StoryLike): { k: string; v: string }[] {
  const place = st.place && st.place in PLACE_LABEL ? s[PLACE_LABEL[st.place as PlaceKey]] : s.none;
  return [
    { k: s.kWhat, v: st.types.map((t) => typeLabel(s, t)).join(', ') },
    { k: s.kWhen, v: st.when ? s[st.when as keyof Strings] : s.none },
    { k: s.kPlace, v: place },
    { k: s.kWhere, v: st.area },
    { k: s.kWords, v: st.words || s.none },
    { k: s.kVoice, v: st.voiceSec ? st.voiceSec + s.sec : s.none },
  ];
}

/** What a share contains: the story (no audio, to keep it small on 3G) and the proof list. */
export interface SharePayload {
  v: 1;
  story: StoryLike;
  proofs: { kind: 'photo' | 'note'; title: string; hash: string; at: number }[];
}
