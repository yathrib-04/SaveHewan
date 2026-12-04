import { createContext, useContext } from 'react';
import { en, type Dict } from './en.ts';
import { am } from './am.ts';
import { om } from './om.ts';
import { EXTRA } from './extra.ts';

export type Lang = 'am' | 'om' | 'en';
export const LANGS: Lang[] = ['am', 'om', 'en'];
/** Index into [en, am, om] triples (the prototype's order). */
export const LI: Record<Lang, number> = { en: 0, am: 1, om: 2 };

export type ExtraKey = keyof typeof EXTRA;
export type Strings = Dict & Record<ExtraKey, string>;

const base: Record<Lang, Dict> = { en, am, om };
const cache = new Map<Lang, Strings>();

export function strings(lang: Lang): Strings {
  const hit = cache.get(lang);
  if (hit) return hit;
  const extra = {} as Record<ExtraKey, string>;
  (Object.keys(EXTRA) as ExtraKey[]).forEach((k) => { extra[k] = EXTRA[k][LI[lang]]; });
  const s = { ...base[lang], ...extra } as Strings;
  cache.set(lang, s);
  return s;
}

/** Replace {name} placeholders. */
export function fill(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}

export interface LangCtx { lang: Lang; setLang: (l: Lang) => void; s: Strings; L: number }
export const LangContext = createContext<LangCtx>({ lang: 'am', setLang: () => {}, s: strings('am'), L: LI.am });
export const useLang = () => useContext(LangContext);
