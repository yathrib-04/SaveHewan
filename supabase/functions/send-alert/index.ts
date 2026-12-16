// Server alert (silent alert, decoy code, and the timer when it fires on the phone; the server timer goes through
// checkin-tick): SMS to her trusted people through the configured provider (SMS_PROVIDER: "mock" sends nothing,
// "smsgate"/"textbee" send a real SMS from the gateway phone).
// A sub-city, her exact location only if she switched it on, and her nickname and code word only if she set them.
// Numbers are used for sending and then dropped: never stored, never logged unmasked.
import { alertBody, parseAlert } from '../_shared/alertInput.ts';
import { json, makeLimiter, preflight } from '../_shared/server.ts';
import { callerId, logEvent, smsSender } from '../_shared/supa.ts';

const limit = makeLimiter(6, 10 * 60 * 1000);
const provider = smsSender();

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const uid = await callerId(req);
  if (!uid) return json({ error: 'auth' }, 401);
  if (!limit(uid)) return json({ ok: false, error: 'rate' }, 429);
  const a = parseAlert(await req.json().catch(() => null));
  if (!a) return json({ ok: false, error: 'invalid' }, 400);
  const body = alertBody(a);
  const results = await Promise.all(a.contacts.map((c) => provider.send(c.phone, body).catch(() => ({ ok: false }))));
  const ok = results.some((r) => r.ok);
  await logEvent(ok ? `alert_${a.trigger}` : 'alert_failed', a.lang);
  return json({ ok, simulated: provider.name === 'mock' });
});
