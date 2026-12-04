import type { Strings } from '../../lib/i18n/index.ts';

export const TYPE_KEYS = ['physical', 'sexual', 'emotional', 'economic', 'online'] as const;
export const WHEN_KEYS = ['today', 'week', 'month', 'earlier'] as const;

export function typeLabel(s: Strings, k: string): string {
  const v = s[('t' + k[0].toUpperCase() + k.slice(1)) as keyof Strings] ?? k;
  return v.charAt(0).toUpperCase() + v.slice(1);
}

export interface StoryLike { types: string[]; when: string | null; area: string; words: string; voiceSec: number }

/** The rows a story is shown as, on her phone and on the counsellor's screen. */
export function storyRows(s: Strings, st: StoryLike): { k: string; v: string }[] {
  return [
    { k: s.kWhat, v: st.types.map((t) => typeLabel(s, t)).join(', ') },
    { k: s.kWhen, v: st.when ? s[st.when as keyof Strings] : s.none },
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
