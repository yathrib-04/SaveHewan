// Silent alert: SMS to her trusted people through a pluggable provider ("mock" for the hackathon).
// Only the sub-city is sent, never GPS unless she switched precise location on.
// Numbers are used for sending and then dropped: never stored, never logged unmasked.
import { alertMessage } from '../_shared/alertText.ts';
import { parseAlert } from '../_shared/alertInput.ts';
import { getProvider } from '../_shared/sms.ts';
import { json, makeLimiter, preflight } from '../_shared/server.ts';
import { callerId, logEvent } from '../_shared/supa.ts';

const limit = makeLimiter(6, 10 * 60 * 1000);
const provider = getProvider(Deno.env.get('SMS_PROVIDER'));

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const uid = await callerId(req);
  if (!uid) return json({ error: 'auth' }, 401);
  if (!limit(uid)) return json({ ok: false, error: 'rate' }, 429);
  const a = parseAlert(await req.json().catch(() => null));
  if (!a) return json({ ok: false, error: 'invalid' }, 400);
  const body = alertMessage(a.lang, a.subcity, a.location);
  const results = await Promise.all(a.contacts.map((c) => provider.send(c.phone, body).catch(() => ({ ok: false }))));
  const ok = results.some((r) => r.ok);
  await logEvent(ok ? `alert_${a.trigger}` : 'alert_failed', a.lang);
  return json({ ok, simulated: provider.name === 'mock' });
});
