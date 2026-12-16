import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, MapPin, MessageSquareText, Send } from 'lucide-react';
import { Btn, cx } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import type { GeoPoint } from '../../lib/backend/index.ts';
import { fill, useLang } from '../../lib/i18n/index.ts';
import { getLocation, getQuickLocation } from '../../lib/location.ts';
import { alertSmsText, smsHref, useOnline } from '../../lib/offline.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';

export const maskPhone = (p: string) => { const d = p.replace(/\D/g, ''); return d.length < 4 ? '••••' : d.slice(0, 2) + '•• ••• •' + d.slice(-2); };

/**
 * Silent alert by SMS. Online, one tap: the server sends the SMS to her trusted people (send-alert, like the decoy
 * and the safety timer), so nothing opens on screen and nothing stays in her sent messages.
 * Offline, if sending fails, or if she prefers: her own SMS app opens with the same message and she presses Send.
 * Where she is comes from the phone at this moment (a map link), not from setup: she may be far from her usual area.
 * Without a position the message says "I am near…" only if she picks where she is now.
 * Her exact location passes through the server only to be put in the SMS: never stored, never logged.
 */
export function Sos() {
  const { s, lang } = useLang();
  const { go, home, openCall, suspendHideLock } = useNav();
  const { api, people } = useSession();
  const online = useOnline();
  /** 'server' = one tap, sent by our SMS service; 'app' = her own SMS app (offline, failed, or her choice). */
  const [via, setVia] = useState<'server' | 'app'>('server');
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [failed, setFailed] = useState(false);
  const [simulated, setSimulated] = useState(false);
  /** The message as sent, so the screen keeps showing what they received. */
  const [sentMsg, setSentMsg] = useState<string | null>(null);
  /** The quick position lookup in flight, so pressing Send in the first second still gets her location. */
  const quickRef = useRef<Promise<GeoPoint | null> | null>(null);
  const contacts = people.contacts;
  const [useLoc, setUseLoc] = useState(true);
  /** undefined = still looking, null = not available (denied, no GPS, timeout). */
  const [fix, setFix] = useState<GeoPoint | null | undefined>(undefined);
  const [opened, setOpened] = useState<number[]>([]);
  /** The sub-city she picked on this screen; null = her usual area from setup. */
  const [here, setHere] = useState<string | null>(null);

  /** Bumped by "Try again". */
  const [tries, setTries] = useState(0);

  // Sign in (anonymous) while she reads the screen, so pressing Send goes out at once.
  useEffect(() => { if (online) void api.ready().catch(() => undefined); }, [api, online]);

  useEffect(() => {
    if (!useLoc || !contacts.length) return;
    let dead = false;
    void (async () => {
      // A quick position first (about 2 s at most) so the message is ready at once,
      // then a better GPS fix replaces it if one comes.
      const q = getQuickLocation();
      quickRef.current = q;
      const quick = await q;
      if (dead) return;
      if (quick) setFix(quick);
      const precise = await getLocation();
      if (!dead) setFix((prev) => precise ?? quick ?? prev ?? null);
    })();
    return () => { dead = true; };
  }, [useLoc, tries, contacts.length]);

  if (!contacts.length) {
    return (
      <div className="col-narrow animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[20px] font-semibold leading-snug">{s.noPeople}</div>
        <Btn variant="accent" onClick={() => go('people')}>{s.addPerson}</Btn>
      </div>
    );
  }

  // Ask where she is only when no position will come (switched off or not found), not while it is still loading,
  // so the screen does not jump under her finger.
  const askArea = !useLoc || fix === null;
  const texts = { located: s.smsAlertLoc, near: s.smsAlertMsg, plain: s.smsAlertPlain, from: s.smsFrom, code: s.smsCode };
  const msg = alertSmsText(texts, here ?? '', useLoc ? fix : null, here !== null, people.myName, people.codeWord);
  const several = contacts.length > 1;
  // With several people she may need to come back and send one by one, so opening the SMS app
  // must not lock the app. With one person the normal lock applies: she comes back to the weather.
  const onOpen = (id?: number) => {
    if (several) suspendHideLock();
    if (id !== undefined) setOpened((o) => (o.includes(id) ? o : [...o, id]));
  };
  const sent = sendState === 'sent';
  const viaApp = !sent && (via === 'app' || !online);

  const send = async () => {
    setSendState('sending');
    const location = !useLoc ? null : fix !== undefined ? fix : await (quickRef.current ?? Promise.resolve(null)).catch(() => null);
    const r = await api.sendAlert({ contacts, subcity: here ?? '', lang, trigger: 'sos', location, from: people.myName || null, code: people.codeWord || null }).catch(() => null);
    if (r?.ok) { setSimulated(r.simulated); setSentMsg(alertSmsText(texts, here ?? '', location, here !== null, people.myName, people.codeWord)); setSendState('sent'); return; }
    setSendState('idle'); setFailed(true); setVia('app');
  };

  const locText = !useLoc ? s.preciseLocSub : fix === undefined ? s.smsLocWait : fix ? s.smsLocOk : s.smsLocNo;

  return (
    <div className="col-narrow animate-up flex-1 flex flex-col py-6 gap-3.5">
      <h2 className="m-0 text-[24px] font-bold leading-snug">{s.smsTitle}</h2>
      {viaApp && (
        <div role="note" className="flex gap-2.5 items-start p-3.5 rounded-[16px] bg-accent-soft text-accent-ink text-[15px] font-semibold leading-snug">
          <AlertTriangle size={20} className="shrink-0 mt-px" aria-hidden />
          <span>{!online ? s.sosOffline + ' ' : failed ? s.sosFail + ' ' : ''}{s.smsWarn}</span>
        </div>
      )}

      {/* Where she is: her phone's position, or (only when none will come) the sub-city she is in now. */}
      {!sent && <div className="flex flex-col gap-2.5 px-4 py-3.5 rounded-[18px] glass">
        <label className="flex items-center justify-between gap-3 min-h-8 cursor-pointer">
          <span className="flex items-start gap-2.5">
            <MapPin size={20} className="shrink-0 mt-0.5 text-accent" aria-hidden />
            <span className="flex flex-col gap-0.5">
              <span className="text-[16px] font-semibold">{s.smsLoc}</span>
              <span className="text-[13px] text-muted leading-snug" aria-live="polite">
                {locText}
                {/* A button inside the label: preventDefault so tapping it never flips the switch. */}
                {useLoc && fix === null && (
                  <> <button type="button" onClick={(e) => { e.preventDefault(); setFix(undefined); setTries((n) => n + 1); }} className="inline p-0 bg-transparent border-0 text-[13px] font-semibold text-ink underline">{s.smsLocRetry}</button></>
                )}
              </span>
            </span>
          </span>
          <input type="checkbox" className="w-6 h-6 shrink-0 accent-[#C2410C]" checked={useLoc} onChange={(e) => setUseLoc(e.target.checked)} />
        </label>
        {askArea && (
          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-line">
            <label htmlFor="sos-area" className="text-[15px] font-semibold">{s.smsAreaNow}</label>
            <select id="sos-area" value={here ?? ''} onChange={(e) => setHere(e.target.value || null)} className="h-12 w-[52%] max-w-[220px] px-3 rounded-xl border border-line2 bg-white text-[16px]">
              <option value="">{s.smsAreaSkip}</option>
              {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        )}
      </div>}

      {!sent && !people.myName && (
        <button type="button" onClick={() => go('people')} className="self-start p-0 bg-transparent border-0 text-[14px] font-semibold text-ink underline text-left">{s.sosAddName}</button>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-muted">{sent ? s.sentSub : s.smsPreview}</span>
        <div className="p-4 rounded-[18px] glass text-[16px] leading-normal break-words">{sentMsg ?? msg}</div>
      </div>

      {!viaApp && (sent ? (
        <div role="status" className="min-h-[60px] rounded-[18px] bg-accent-soft text-accent-ink text-[18px] font-bold flex items-center justify-center gap-2.5 px-4 text-center">
          <CheckCircle2 size={22} aria-hidden />{s.sent}{simulated && <span className="text-[13px] font-semibold">(demo: no real SMS)</span>}
        </div>
      ) : (
        <>
          <button type="button" onClick={() => void send()} disabled={sendState === 'sending'}
            className="min-h-[60px] rounded-[18px] bg-accent text-white border-0 text-[18px] font-bold flex items-center justify-center gap-2.5 px-4 text-center disabled:opacity-70">
            <Send size={22} aria-hidden />{sendState === 'sending' ? s.sending : s.sosSend}
          </button>
          <div className="flex items-center justify-between gap-3 text-[14px] text-muted leading-normal -mt-1">
            <span>{s.sosSub}</span>
            <button type="button" onClick={() => setVia('app')} className="shrink-0 p-0 bg-transparent border-0 text-[14px] font-semibold text-ink underline">{s.sosUseApp}</button>
          </div>
        </>
      ))}

      {viaApp && <>
      <a href={smsHref(contacts.map((c) => c.phone), msg)} onClick={() => onOpen()}
        className="min-h-[60px] rounded-[18px] bg-accent text-white text-[18px] font-bold flex items-center justify-center gap-2.5 px-4 text-center no-underline">
        <MessageSquareText size={22} aria-hidden />{several ? fill(s.smsToAll, { n: contacts.length }) : s.smsOpen}
      </a>
      <div className="text-[14px] text-muted leading-normal -mt-1">{s.smsSub}</div>

      {several && (
        <div className="flex flex-col gap-2">
          <div className="text-[14px] text-muted leading-snug">{s.smsEach}</div>
          {contacts.map((c) => {
            const done = opened.includes(c.id);
            return (
              <a key={c.id} href={smsHref([c.phone], msg)} onClick={() => onOpen(c.id)}
                className={cx('min-h-14 px-4 rounded-[16px] border flex items-center justify-between gap-3 no-underline text-ink', done ? 'border-accent bg-accent-soft' : 'border-line2 bg-white')}>
                <span className="flex flex-col">
                  <span className="text-[16px] font-semibold">{c.name}</span>
                  <span className="text-[13px] text-muted">{maskPhone(c.phone)}</span>
                </span>
                {done
                  ? <span className="flex items-center gap-1 text-[13px] font-semibold text-accent-ink"><Check size={16} aria-hidden />{s.smsOpened}</span>
                  : <MessageSquareText size={20} className="text-accent" aria-hidden />}
              </a>
            );
          })}
        </div>
      )}
      </>}

      <div className="grid grid-cols-2 gap-3 mt-1">
        <button type="button" onClick={() => openCall('991')} className="min-h-[60px] rounded-[18px] glass text-[16px] font-bold">{s.call991}</button>
        <button type="button" onClick={() => openCall('7711')} className="min-h-[60px] rounded-[18px] glass text-[16px] font-bold">{s.call7711}</button>
      </div>
      <Btn variant="dark" onClick={home}>{s.done}</Btn>
    </div>
  );
}
