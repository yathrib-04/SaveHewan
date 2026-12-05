// Opt-in anonymous count of a saved story: sub-city + abuse type(s), nothing else.
// Her phone calls this only if she ticked "Add my story to anonymous counts" and is online;
// nothing is queued for later. The month is added by the database; the event row is blanked
// by a trigger after it is added to the monthly counter (see migration 3).
import { json, makeLimiter, preflight } from '../_shared/server.ts';
import { callerId, logEvent } from '../_shared/supa.ts';
import { ABUSE_TYPES, isAbuseType, isSubcity } from '../_shared/taxonomy.ts';

declare const Deno: { serve(h: (r: Request) => Promise<Response>): void };

const limit = makeLimiter(1, 24 * 60 * 60 * 1000); // one story count per device per day (best effort)

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const who = await callerId(req);
  if (!who) return json({ error: 'auth' }, 401);
  const body = await req.json().catch(() => null) as { subcity?: unknown; types?: unknown } | null;
  const types = Array.isArray(body?.types) ? [...new Set(body.types.filter(isAbuseType))].slice(0, ABUSE_TYPES.length) : [];
  if (!isSubcity(body?.subcity) || !types.length) return json({ error: 'invalid' }, 400);
  if (!limit(who)) return json({ ok: true, counted: false });
  for (const t of types) await logEvent('story_counted', null, { subcity: body.subcity, abuse_type: t });
  return json({ ok: true, counted: true });
});
