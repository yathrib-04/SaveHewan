// Anonymous insights for partner organisations (/insights). Counts only.
// The caller must be a signed-in user listed in insight_partners. Raw counters are read with the
// service role and passed through buildInsights, so a count under 10 never leaves the server.
import { buildInsights, lastMonths, type CountRow } from '../_shared/insights.ts';
import { json, preflight } from '../_shared/server.ts';
import { adminClient, callerId } from '../_shared/supa.ts';

declare const Deno: { serve(h: (r: Request) => Promise<Response>): void };

const MONTHS = 6;

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const who = await callerId(req);
  if (!who) return json({ error: 'auth' }, 401);
  const db = adminClient();
  const { data: partner } = await db.from('insight_partners').select('user_id').eq('user_id', who).maybeSingle();
  if (!partner) return json({ error: 'not a partner' }, 403);
  const months = lastMonths(MONTHS);
  const { data, error } = await db.from('insight_counts').select('month, subcity, abuse_type, n, synthetic').gte('month', months[0] + '-01');
  if (error) return json({ error: 'db' }, 500);
  const rows: CountRow[] = (data ?? []).map((r: { month: string; subcity: string; abuse_type: string; n: number; synthetic: boolean }) => ({ ...r, month: String(r.month).slice(0, 7) }));
  return json(buildInsights(rows, months));
});
