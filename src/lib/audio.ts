// One player for the whole app. Order of fallbacks for every Listen button:
//   1. a pre-recorded clip at /audio/{lang}/{id}.mp3 (recorded by our team; best for Amharic and Afaan Oromoo)
//   2. the browser's own voice (Web Speech API), ONLY if the phone really has a voice for that language
//   3. nothing: the caller shows "Audio for this language is coming soon."
// The list of recorded clips is made at build time from public/audio (see vite.config.ts), so we
// never ask the network whether a clip exists: this also works offline.
import clips from 'virtual:audio-clips';

export type AudioLang = 'am' | 'om' | 'en';
export interface PlayRequest { key: string; text: string; lang: AudioLang; id?: string }
export type PlayResult = 'clip' | 'voice' | 'none';

const CLIPS = new Set(clips);
let current: string | null = null;
let el: HTMLAudioElement | null = null;
let token = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export function subscribe(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }
export const playingKey = () => current;
export const clipUrl = (lang: AudioLang, id: string) => `/audio/${lang}/${id}.mp3`;
export const hasClip = (lang: AudioLang, id: string) => CLIPS.has(`${lang}/${id}`);

/** "am-ET", "am_ET" and "am" all mean Amharic. */
export const voiceMatches = (voiceLang: string, lang: AudioLang) => voiceLang.toLowerCase().replace('_', '-').split('-')[0] === lang;

/** A browser voice for this language, or null. Checked, never assumed: most phones have no Amharic or Afaan Oromoo voice. */
export function voiceFor(lang: AudioLang): Promise<SpeechSynthesisVoice | null> {
  const s = synth();
  if (!s) return Promise.resolve(null);
  const pick = () => s.getVoices().find((v) => voiceMatches(v.lang, lang)) ?? null;
  if (s.getVoices().length) return Promise.resolve(pick());
  // Some browsers load their voice list a moment after the page opens.
  return new Promise((res) => {
    const t = setTimeout(() => res(pick()), 1200);
    s.addEventListener('voiceschanged', () => { clearTimeout(t); res(pick()); }, { once: true });
  });
}

export function stop(): void {
  token++;
  if (el) { el.onended = null; el.pause(); el = null; }
  synth()?.cancel();
  if (current !== null) { current = null; emit(); }
}

export async function play(r: PlayRequest): Promise<PlayResult> {
  stop();
  const mine = ++token;
  const done = () => { if (token === mine) { current = null; el = null; emit(); } };
  if (r.id && hasClip(r.lang, r.id)) {
    current = r.key; emit();
    el = new Audio(clipUrl(r.lang, r.id));
    el.onended = done;
    try { await el.play(); return 'clip'; } catch { if (token !== mine) return 'clip'; el = null; current = null; emit(); }
  }
  const voice = r.text.trim() ? await voiceFor(r.lang) : null;
  if (token !== mine) return 'none'; // she tapped something else meanwhile
  const s = synth();
  if (!voice || !s) return 'none';
  const u = new SpeechSynthesisUtterance(r.text);
  u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
  u.onend = done; u.onerror = done;
  current = r.key; emit();
  s.speak(u);
  return 'voice';
}
