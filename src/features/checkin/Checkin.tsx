import { useEffect, useRef, useState } from 'react';
import { Btn, DemoNote, ListenButton, Option } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { peopleLabel } from '../help/Help.tsx';
import { useOnline } from '../../lib/offline.ts';

const DEMO = import.meta.env.VITE_DEMO_SPEED === '1';
const PRESETS = [5, 15, 30];
/** Same limit as the server (checkin function MAX_MIN). */
const MAX_MIN = 240;

/**
 * Safety timer. With Supabase the timer lives on the server (checkins table + a job every minute),
 * so the alert goes out even if her phone dies. Demo speed (1 minute = 1 second) runs on the phone.
 */
export function CheckinScreen() {
  const { s, lang } = useLang();
  const { go } = useNav();
  const { api, people, checkin, saveCheckin } = useSession();
  const [preset, setPreset] = useState<number | null>(15);
  const [hh, setHh] = useState('');
  const [mm, setMm] = useState('');
  const custom = preset === null;
  const customMins = (parseInt(hh || '0', 10) || 0) * 60 + (parseInt(mm || '0', 10) || 0);
  const mins = custom ? customMins : preset;
  const validMins = mins >= 1 && mins <= MAX_MIN;
  const [now, setNow] = useState(Date.now());
  const [end, setEnd] = useState<'ok' | 'alert' | null>(null);
  const [err, setErr] = useState(false);
  const fired = useRef(false);
  const clientSide = DEMO || api.mode === 'local';
  const online = useOnline();
  const needsNet = !clientSide && !online; // the real timer lives on the server
  const unit = checkin?.demo ? 1000 : 60_000;

  useEffect(() => {
    if (!checkin) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [checkin]);

  const left = checkin ? Math.max(0, Math.ceil((checkin.dueAt - now) / unit)) : 0;

  // Time is up. Client-side timers send the alert from here; server timers already fired it.
  useEffect(() => {
    if (!checkin || now < checkin.dueAt || fired.current) return;
    fired.current = true;
    (async () => {
      if (!checkin.id) await api.sendAlert({ contacts: people.contacts, subcity: people.area, lang, trigger: 'timer' }).catch(() => undefined);
      await saveCheckin(null);
      setEnd('alert');
    })();
  }, [now, checkin, api, people, lang, saveCheckin]);

  const start = async () => {
    if (!people.contacts.length) return go('people');
    if (!validMins) return;
    setErr(false); fired.current = false; setEnd(null);
    const startedAt = Date.now();
    if (clientSide) return saveCheckin({ id: null, dueAt: startedAt + mins * (DEMO ? 1000 : 60_000), demo: DEMO, startedAt });
    try {
      const r = await api.startCheckin({ minutes: mins, subcity: people.area, lang, contacts: people.contacts });
      if (!r) throw new Error('no checkin');
      await saveCheckin({ id: r.id, dueAt: new Date(r.due_at).getTime(), demo: false, startedAt });
    } catch { setErr(true); }
  };
  const ok = async () => {
    if (!checkin) return;
    try { if (checkin.id) await api.checkinOk(checkin.id); } catch { setErr(true); return; }
    await saveCheckin(null); setEnd('ok');
  };
  const more = async () => {
    if (!checkin) return;
    if (checkin.id) {
      try {
        const r = await api.checkinExtend(checkin.id, 30);
        if (r) await saveCheckin({ ...checkin, dueAt: new Date(r.due_at).getTime() });
      } catch { setErr(true); }
    } else await saveCheckin({ ...checkin, dueAt: checkin.dueAt + 30 * unit });
  };

  if (end) {
    return (
      <div className="col-narrow animate-up flex-1 py-6 flex flex-col justify-between gap-4">
        <div className="animate-pop pt-7 text-[26px] font-bold leading-snug">{end === 'ok' ? s.ciSafe : s.ciAlert}</div>
        <Btn className="text-[16px] font-semibold" onClick={() => setEnd(null)}>{s.done}</Btn>
      </div>
    );
  }

  if (checkin) {
    return (
      <div className="col-narrow animate-up flex-1 py-6 flex flex-col justify-between gap-4">
        <div className="flex flex-col items-center gap-2.5 pt-7">
          <div className="text-[84px] font-bold tracking-[-2px]" aria-live="polite">{left}</div>
          <div className="text-[18px] text-muted">{s.min} {s.ciLeftLabel}</div>
          {checkin.demo && <div className="text-[12px] text-muted mt-2.5">{s.demoSpeed}</div>}
        </div>
        <div className="flex flex-col gap-2.5">
          {needsNet && <div role="status" className="p-3.5 rounded-[16px] bg-chip text-[15px] font-semibold leading-snug">{s.needsNet}</div>}
          {err && <div role="alert" className="text-[15px] text-accent-ink">{s.netError}</div>}
          <Btn variant="dark" className="min-h-[72px] text-[22px] rounded-[22px]" onClick={ok}>{s.ciOk}</Btn>
          <Btn className="text-[16px] font-semibold" onClick={more}>{s.ciMore}</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="col-narrow animate-up flex-1 py-6 flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-[28px] font-bold leading-tight">{s.ciTitle}</h2><ListenButton id="checkin" text={`${s.ciTitle} ${s.ciSub}`} /></div>
        <p className="m-0 text-[16px] text-muted leading-normal">{s.ciSub}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1.5">
          {PRESETS.map((m) => <Option key={m} on={preset === m} onClick={() => setPreset(m)} className="min-h-16 text-center text-[18px] font-bold px-1">{m} {s.min}</Option>)}
          <Option on={custom} onClick={() => setPreset(null)} className="min-h-16 text-center text-[16px] font-bold px-1">{s.ciCustom}</Option>
        </div>
        {custom && (
          <div className="glass rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-end gap-3">
              <label className="flex flex-col gap-1 text-[14px] font-semibold flex-1">{s.ciHours}
                <input inputMode="numeric" value={hh} onChange={(e) => setHh(e.target.value.replace(/\D/g, '').slice(0, 1))} placeholder="0"
                  className="h-14 rounded-xl border border-line2 bg-white px-4 text-[20px] font-bold" />
              </label>
              <label className="flex flex-col gap-1 text-[14px] font-semibold flex-1">{s.ciMinutes}
                <input inputMode="numeric" value={mm} onChange={(e) => setMm(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="0"
                  className="h-14 rounded-xl border border-line2 bg-white px-4 text-[20px] font-bold" />
              </label>
            </div>
            <div className={validMins ? 'text-[14px] text-muted' : 'text-[14px] text-accent-ink font-semibold'} aria-live="polite">{validMins ? `= ${mins} ${s.min}` : s.ciRange}</div>
          </div>
        )}
        <div className="text-[14px] text-muted">{peopleLabel(s, people.contacts.map((c) => c.name))}</div>
        {clientSide && !DEMO && <DemoNote>Local demo mode: this timer runs on the phone only. With Supabase it runs on the server.</DemoNote>}
      </div>
      <div className="flex flex-col gap-2.5">
        {needsNet && <div role="status" className="p-3.5 rounded-[16px] bg-chip text-[15px] font-semibold leading-snug">{s.needsNet}</div>}
        {err && <div role="alert" className="text-[15px] text-accent-ink">{s.netError}</div>}
        <Btn variant="accent" className="min-h-16 text-[18px] rounded-[20px]" disabled={needsNet || !validMins} onClick={start}>{s.ciStart}</Btn>
      </div>
    </div>
  );
}
