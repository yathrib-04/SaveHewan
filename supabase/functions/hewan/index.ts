// Hewan pipeline, in this exact order:
// 1. danger check (rules, no AI)  2. scrub personal data  3. vetted answer from `knowledge`
// (AI may only choose which one)  4. action chips, always including "Talk to a person".
// No chat is stored; only an event name is logged.
import { CHIPS, KNOWLEDGE_INTENT, classify, filterOutput, isLang, scrub, type Intent } from '../_shared/hewanCore.ts';
import { detectDanger } from '../_shared/dangerRules.ts';
import { json, makeLimiter, preflight } from '../_shared/server.ts';
import { adminClient, logEvent } from '../_shared/supa.ts';
import { getSelector } from './llm.ts';

const limit = makeLimiter(30, 10 * 60 * 1000);
const selector = getSelector();

async function vetted(intent: Intent, lang: string): Promise<string | null> {
  const { data } = await adminClient().from('knowledge').select('answer')
    .eq('intent', KNOWLEDGE_INTENT[intent]).eq('lang', lang).not('reviewed_at', 'is', null).maybeSingle();
  return data?.answer ? filterOutput(data.answer) : null;
}

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await req.json().catch(() => null) as { text?: unknown; lang?: unknown; session?: unknown } | null;
  const text = typeof body?.text === 'string' ? body.text.slice(0, 600) : '';
  const lang = isLang(body?.lang) ? body.lang : 'am';
  const session = typeof body?.session === 'string' ? body.session.slice(0, 64) : 'anon';
  if (!text.trim()) return json({ error: 'empty' }, 400);
  if (!limit(session)) return json({ intent: 'fallback', text: await vetted('fallback', lang), chips: CHIPS.fallback, scrubbed: false, danger: false });

  // 1. Danger first. Never wait for the AI.
  if (detectDanger(text)) {
    void logEvent('hewan_danger', lang);
    return json({ intent: 'danger', text: await vetted('danger', lang), chips: CHIPS.danger, scrubbed: false, danger: true });
  }
  // 2. Scrub (the phone already did; this is defence in depth).
  const { clean, scrubbed } = scrub(text);
  // 3. Keyword intent; the AI only chooses a label when keywords did not match.
  let intent = classify(clean);
  if (intent === 'fallback' && selector) {
    intent = (await selector.select(clean, lang).catch(() => null)) ?? 'fallback';
  }
  void logEvent('hewan_' + intent, lang);
  return json({ intent, text: intent === 'abuse' ? null : await vetted(intent, lang), chips: CHIPS[intent], scrubbed, danger: false });
});
