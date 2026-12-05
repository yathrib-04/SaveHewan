import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { Btn, DemoNote } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import type { GeoPoint } from '../../lib/backend/index.ts';
import { useLang } from '../../lib/i18n/index.ts';
import { smsHref, useOnline } from '../../lib/offline.ts';

export const maskPhone = (p: string) => { const d = p.replace(/\D/g, ''); return d.length < 4 ? '••••' : d.slice(0, 2) + '•• ••• •' + d.slice(-2); };

function getLocation(): Promise<GeoPoint | null> {
  return new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }), () => res(null), { timeout: 8000, maximumAge: 60000 });
  });
}

/** Silent alert: 5-second countdown she can cancel, then the server sends an SMS to her trusted people. */
export function Sos() {
  const { s, lang } = useLang();
  const { go, back, home, openCall } = useNav();
  const online = useOnline();
  const { people, api } = useSession();
  const [left, setLeft] = useState(5);
  const [phase, setPhase] = useState<'count' | 'sending' | 'done' | 'error'>('count');
  const [simulated, setSimulated] = useState(false);
  const sent = useRef(false);
  const none = people.contacts.length === 0;

  useEffect(() => {
    if (none || phase !== 'count' || !online) return; // offline: nothing is sent or queued; she gets the SMS option
    if (left <= 0) {
      if (sent.current) return;
      sent.current = true;
      setPhase('sending');
      (async () => {
        const location = people.precise ? await getLocation() : null;
        const r = await api.sendAlert({ contacts: people.contacts, subcity: people.area, lang, trigger: 'sos', location });
        setSimulated(r.simulated);
        setPhase(r.ok ? 'done' : 'error');
      })().catch(() => setPhase('error'));
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, phase, none, people, api, lang, online]);

  if (none) {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[20px] font-semibold leading-snug">{s.noPeople}</div>
        <Btn variant="accent" onClick={() => go('people')}>{s.addPerson}</Btn>
      </div>
    );
  }
  // No internet: offer a prepared SMS over the normal phone network, with the sent-messages warning first.
  const smsBox = (
    <div className="flex flex-col gap-3">
      <div className="text-[15px] text-muted leading-normal">{s.smsSub}</div>
      <div role="note" className="flex gap-2.5 items-start p-3.5 rounded-[16px] bg-accent-soft text-accent-ink text-[15px] font-semibold leading-snug">
        <AlertTriangle size={20} className="shrink-0 mt-px" aria-hidden />{s.smsWarn}
      </div>
      <a href={smsHref(people.contacts.map((c) => c.phone), s.sosMsg + people.area)} className="min-h-[60px] rounded-[18px] bg-accent text-white text-[18px] font-bold flex items-center justify-center no-underline">{s.smsOpen}</a>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => openCall('991')} className="min-h-[60px] rounded-[18px] bg-white border border-line text-[16px] font-bold">{s.call991}</button>
        <button type="button" onClick={() => openCall('7711')} className="min-h-[60px] rounded-[18px] bg-white border border-line text-[16px] font-bold">{s.call7711}</button>
      </div>
    </div>
  );
  if (!online && phase === 'count') {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[24px] font-bold leading-snug">{s.smsTitle}</div>
        {smsBox}
      </div>
    );
  }
  if (phase === 'count' || phase === 'sending') {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center items-center py-6 gap-5">
        <div className="animate-pulse-ring w-[180px] h-[180px] rounded-full bg-accent text-white flex items-center justify-center text-[80px] font-bold" aria-live="polite">{Math.max(left, 0)}</div>
        <div className="text-[20px] font-semibold text-center">{s.sending}</div>
        {phase === 'count' && <Btn className="w-full min-h-16 text-[18px]" onClick={back}>{s.cancel}</Btn>}
      </div>
    );
  }
  if (phase === 'error') {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[20px] font-semibold leading-snug">{s.netError}</div>
        <Btn variant="dark" onClick={() => { sent.current = false; setLeft(0); setPhase('count'); }}>{s.silentAlert}</Btn>
        {smsBox}
      </div>
    );
  }
  return (
    <div className="col animate-pop flex-1 flex flex-col justify-center py-6 gap-3.5">
      <div className="w-[72px] h-[72px] rounded-full bg-ink text-white flex items-center justify-center"><Check size={36} strokeWidth={2.2} aria-hidden /></div>
      <div className="text-[28px] font-bold">{s.sent}</div>
      <div className="text-[16px] text-muted leading-normal">{s.sentSub}</div>
      <div className="p-4 rounded-[18px] bg-white border border-line text-[16px] leading-normal">{s.sosMsg + people.area}</div>
      {people.contacts.map((c) => (
        <div key={c.id} className="flex justify-between text-[15px] px-1"><span className="font-semibold">{c.name}</span><span className="text-muted">{maskPhone(c.phone)}</span></div>
      ))}
      <Btn variant="dark" className="mt-1.5" onClick={home}>{s.done}</Btn>
      {simulated && (
        <DemoNote>{api.mode === 'local'
          ? 'Local demo mode: nothing was sent. With Supabase configured, the server sends the SMS.'
          : 'Demo: the SMS provider is "mock". The server logged a masked number and sent nothing.'}</DemoNote>
      )}
    </div>
  );
}
