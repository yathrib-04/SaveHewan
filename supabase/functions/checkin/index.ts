// Safety timer on the server: start / ok / extend / location. The scheduled `checkin-tick` fires overdue timers.
// subcity = where she said she is going. Her exact location is held only if she chose to share it, sealed,
// and deleted with the row (on "I am OK", or by checkin-tick once the alert is sent). Her name, if she gave
// one, is sealed the same way so the alert says who it is from.
import { parseAlert, parseLocation } from '../_shared/alertInput.ts';
import { seal } from '../_shared/sealed.ts';
import { json, makeLimiter, preflight } from '../_shared/server.ts';
import { adminClient, callerId, logEvent } from '../_shared/supa.ts';

const limit = makeLimiter(30, 10 * 60 * 1000);
const SECRET = Deno.env.get('CHECKIN_SECRET') ?? '';
const MAX_MIN = 240;

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  const uid = await callerId(req);
  if (!uid) return json({ error: 'auth' }, 401);
  if (!limit(uid)) return json({ error: 'rate' }, 429);
  if (SECRET.length < 32) return json({ error: 'server not configured' }, 500);
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  const db = adminClient();

  if (b?.action === 'start') {
    const minutes = Number(b.minutes);
    // Any whole number of minutes from 1 to MAX_MIN (presets or her own custom time).
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_MIN) return json({ error: 'minutes' }, 400);
    const a = parseAlert({ ...b, trigger: 'timer' });
    if (!a) return json({ error: 'invalid' }, 400);
    const due = new Date(Date.now() + minutes * 60_000).toISOString();
    const { data, error } = await db.from('checkins').insert({
      device_id: uid, due_at: due, subcity: a.subcity, lang: a.lang,
      contacts_encrypted_for_send: await seal(SECRET, a.contacts),
      location_sealed: a.location ? await seal(SECRET, a.location) : null,
      // Her nickname and code word, sealed together; deleted with the row.
      from_sealed: a.from || a.code ? await seal(SECRET, { name: a.from, code: a.code }) : null,
    }).select('id, due_at').single();
    if (error) return json({ error: 'db' }, 500);
    await logEvent('timer_started', a.lang);
    return json(data);
  }
  const id = typeof b?.id === 'string' ? b.id : '';
  if (b?.action === 'ok') {
    await db.from('checkins').delete().eq('id', id).eq('device_id', uid).eq('status', 'running');
    await logEvent('timer_ok');
    return json({ ok: true });
  }
  if (b?.action === 'location') {
    // Her latest position, while the app is open. Only for her own running timer.
    const loc = parseLocation(b.location);
    if (!loc) return json({ error: 'invalid' }, 400);
    const { data } = await db.from('checkins').update({ location_sealed: await seal(SECRET, loc) })
      .eq('id', id).eq('device_id', uid).eq('status', 'running').select('id');
    return data?.length ? json({ ok: true }) : json({ error: 'not found' }, 404);
  }
  if (b?.action === 'extend') {
    const { data: row } = await db.from('checkins').select('due_at, created_at').eq('id', id).eq('device_id', uid).eq('status', 'running').maybeSingle();
    if (!row) return json({ error: 'not found' }, 404);
    const next = new Date(new Date(row.due_at).getTime() + 30 * 60_000);
    if (next.getTime() - new Date(row.created_at).getTime() > MAX_MIN * 60_000) return json({ error: 'too long' }, 400);
    const { data } = await db.from('checkins').update({ due_at: next.toISOString() }).eq('id', id).eq('device_id', uid).select('due_at').single();
    return json(data);
  }
  return json({ error: 'action' }, 400);
});
