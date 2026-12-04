// Runs every minute (pg_cron). Fires overdue safety timers, then deletes them.
import { alertMessage } from '../_shared/alertText.ts';
import type { AlertContact } from '../_shared/alertInput.ts';
import { unseal } from '../_shared/sealed.ts';
import { getProvider } from '../_shared/sms.ts';
import { json } from '../_shared/server.ts';
import { adminClient, logEvent } from '../_shared/supa.ts';

const provider = getProvider(Deno.env.get('SMS_PROVIDER'));
const SECRET = Deno.env.get('CHECKIN_SECRET') ?? '';

Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization') ?? '';
  if (auth !== `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`) return json({ error: 'forbidden' }, 403);
  const db = adminClient();
  // Claim overdue rows atomically so two runs never send twice.
  const { data: rows } = await db.from('checkins').update({ status: 'fired' })
    .eq('status', 'running').lte('due_at', new Date().toISOString())
    .select('id, subcity, lang, contacts_encrypted_for_send');
  let fired = 0;
  for (const r of rows ?? []) {
    try {
      const contacts = await unseal<AlertContact[]>(SECRET, r.contacts_encrypted_for_send);
      const body = alertMessage(r.lang, r.subcity, null);
      await Promise.all(contacts.map((c) => provider.send(c.phone, body).catch(() => ({ ok: false }))));
      fired++;
      await logEvent('timer_fired', r.lang);
    } finally {
      await db.from('checkins').delete().eq('id', r.id);
    }
  }
  return json({ fired });
});
