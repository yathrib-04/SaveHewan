// USSD menu logic (stateless). The gateway sends the whole path of inputs joined by "*",
// so we replay it from the start each time. Ported from prototype/Ussd.dc.html reply().
import { USSD_LANG_MENU, USSD_TEXT } from './ussdText.ts';

export type UssdNode = 'lang' | 'main' | 'danger' | 'need' | 'area' | 'found' | 'cat' | 'when' | 'saved' | 'abuse' | 'abuseYes' | 'abuseNo' | 'ended';
export type UssdEffect =
  | { kind: 'danger' }
  | { kind: 'found'; need: number; area: number; sms: string }
  | { kind: 'saved'; cat: number; when: number; code: string };

export interface UssdResult { end: boolean; body: string; node: UssdNode; lang: number; effect?: UssdEffect }

const END_NODES: UssdNode[] = ['danger', 'found', 'saved', 'abuseYes', 'abuseNo', 'ended'];

export function handleUssd(text: string, deps: { makeCode: () => string; makeAppt: () => string }): UssdResult {
  const inputs = text === '' ? [] : text.split('*');
  let node: UssdNode = 'lang';
  let lang = 0; // 0 am, 1 om, 2 en (prototype order)
  let need = 0, cat = 0;
  let effect: UssdEffect | undefined;
  for (const v of inputs) {
    if (END_NODES.includes(node)) break;
    const n = parseInt(v, 10);
    if (node === 'lang') { if (n >= 1 && n <= 3) { lang = n - 1; node = 'main'; } continue; }
    if (v === '0' && node === 'main') { node = 'ended'; continue; }
    if (v === '0') { node = node === 'area' ? 'need' : node === 'when' ? 'cat' : 'main'; continue; }
    if (node === 'main') { node = (['main', 'danger', 'need', 'cat', 'abuse'] as UssdNode[])[n] ?? 'main'; if (node === 'danger') effect = { kind: 'danger' }; continue; }
    if (node === 'need') { if (n >= 1 && n <= 5) { need = n; node = 'area'; } continue; }
    if (node === 'area') {
      if (n >= 1 && n <= 7) { node = 'found'; effect = { kind: 'found', need, area: n, sms: USSD_TEXT.sms[lang].replace('{n}', deps.makeAppt()) }; }
      continue;
    }
    if (node === 'cat') { if (n >= 1 && n <= 8) { cat = n; node = 'when'; } continue; }
    if (node === 'when') { if (n >= 1 && n <= 4) { node = 'saved'; effect = { kind: 'saved', cat, when: n, code: deps.makeCode() }; } continue; }
    if (node === 'abuse') { node = n === 1 ? 'abuseYes' : 'abuseNo'; continue; }
  }
  let body: string;
  if (node === 'lang') body = USSD_LANG_MENU;
  else if (node === 'saved' && effect?.kind === 'saved') body = USSD_TEXT.saved[lang].replace('{code}', effect.code);
  else body = USSD_TEXT[node][lang];
  const end = END_NODES.includes(node);
  return { end, body, node, lang, effect };
}

export function formatUssd(r: UssdResult): string {
  return (r.end ? 'END ' : 'CON ') + r.body;
}
