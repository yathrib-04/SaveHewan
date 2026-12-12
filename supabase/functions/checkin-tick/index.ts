// Runs every minute (pg_cron). Fires overdue safety timers, then deletes them (with her location and name, if given).
import { alertMessage } from '../_shared/alertText.ts';
import type { AlertContact } from '../_shared/alertInput.ts';
import { unseal } from '../_shared/sealed.ts';
import { json } from '../_shared/server.ts';
import { adminClient, logEvent, smsSender } from '../_shared/supa.ts';

const provider = smsSender();
const SECRET = Deno.env.get('CHECKIN_SECRET') ?? '';
// Only pg_cron knows this (stored in Vault as 'cron_secret', migration 4). Works with or without legacy API keys.
const CRON = Deno.env.get('CRON_SECRET') ?? '';

function sameSecret(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (!CRON || !sameSecret(req.headers.get('x-cron-secret') ?? '', CRON)) return json({ error: 'forbidden' }, 403);
  const db = adminClient();
  // Claim overdue rows atomically so two runs never send twice.
  const { data: rows } = await db.from('checkins').update({ status: 'fired' })
    .eq('status', 'running').lte('due_at', new Date().toISOString())
    .select('id, subcity, lang, contacts_encrypted_for_send, location_sealed, from_sealed');
  let fired = 0;
  for (const r of rows ?? []) {
    try {
      const contacts = await unseal<AlertContact[]>(SECRET, r.contacts_encrypted_for_send);
      const location = r.location_sealed ? await unseal<{ lat: number; lng: number }>(SECRET, r.location_sealed).catch(() => null) : null;
      // Older rows sealed only her name (a string); newer ones seal { name, code }.
      const sender = r.from_sealed ? await unseal<string | { name?: string | null; code?: string | null }>(SECRET, r.from_sealed).catch(() => null) : null;
      const from = typeof sender === 'string' ? sender : sender?.name ?? null;
      const code = sender && typeof sender === 'object' ? sender.code ?? null : null;
      // The timer's sub-city is where she said she was going.
      const body = alertMessage(r.lang, r.subcity, location, from, code, true);
      await Promise.all(contacts.map((c) => provider.send(c.phone, body).catch(() => ({ ok: false }))));
      fired++;
      await logEvent('timer_fired', r.lang);
    } finally {
      await db.from('checkins').delete().eq('id', r.id);
    }
  }
  return json({ fired });
});
