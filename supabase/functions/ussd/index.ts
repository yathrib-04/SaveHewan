// USSD endpoint. Accepts the common aggregator POST (sessionId, serviceCode, phoneNumber, text)
// as form data or JSON and answers in plain text starting with "CON " or "END ".
// The phone number is never stored with a report and is masked in logs.
import { formatUssd, handleUssd } from '../_shared/ussd.ts';
import { getProvider, maskPhone, validPhone } from '../_shared/sms.ts';
import { corsHeaders, preflight } from '../_shared/server.ts';
import { adminClient, callerId, logEvent } from '../_shared/supa.ts';
import { ABUSE_TYPES } from '../_shared/taxonomy.ts';

const provider = getProvider(Deno.env.get('SMS_PROVIDER'));
const SHARED = Deno.env.get('USSD_SHARED_SECRET');
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function makeCode(): string {
  const out: string[] = [];
  while (out.length < 6) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && out.length < 6) out.push(ALPHA[b % 31]);
  return out.slice(0, 3).join('') + '-' + out.slice(3).join('');
}
const makeAppt = () => String(1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
async function sha256Hex(s: string) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');
}
function sameSecret(a: string | null, b: string): boolean {
  if (a === null || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const text = (body: string, status = 200) => new Response(body, { status, headers: { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8' } });

Deno.serve(async (req) => {
  const pre = preflight(req); if (pre) return pre;
  if (req.method !== 'POST') return text('END Method not allowed', 405);
  // Two kinds of caller: the aggregator (shared secret) and the signed-in web demo (/ussd-demo).
  // Only the aggregator may make the server send an SMS, so the demo cannot be used to text any number.
  const fromAggregator = !!SHARED && sameSecret(req.headers.get('x-ussd-secret'), SHARED);
  if (!fromAggregator && !(await callerId(req))) return text('END Forbidden', 403);
  const ct = req.headers.get('content-type') ?? '';
  let p: Record<string, string> = {};
  if (ct.includes('application/json')) p = (await req.json().catch(() => ({}))) as Record<string, string>;
  else p = Object.fromEntries(new URLSearchParams(await req.text()));
  const path = String(p.text ?? '').slice(0, 64);
  if (!/^[0-9*#]*$/.test(path)) return text('END Invalid input');
  const phone = String(p.phoneNumber ?? '');

  const r = handleUssd(path, { makeCode, makeAppt });
  const lang = (['am', 'om', 'en'] as const)[r.lang];
  console.info(`[ussd] session=${String(p.sessionId ?? '').slice(0, 24)} phone=${maskPhone(phone)} node=${r.node}`);
  if (r.end && r.effect) {
    if (r.effect.kind === 'danger') await logEvent('ussd_danger', lang);
    if (r.effect.kind === 'found') {
      if (fromAggregator && validPhone(phone)) await provider.send(phone, r.effect.sms).catch(() => undefined);
      await logEvent('ussd_found', lang);
    }
    if (r.effect.kind === 'saved') {
      await adminClient().from('ussd_reports').insert({ code_hash: await sha256Hex('savehewan-share:' + r.effect.code), category: r.effect.cat, when_code: r.effect.when });
      await logEvent('ussd_saved', lang, { abuse_type: ABUSE_TYPES[r.effect.cat - 1] }); // no sub-city on this path
    }
  }
  return text(formatUssd(r));
});
