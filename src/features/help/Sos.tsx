import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, MessageSquare } from 'lucide-react';
import { Btn, Card, DemoNote, Title, ico } from '../../components/ui.tsx';
import { CallTile } from './Help.tsx';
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
        <h1 className="m-0 text-[20px] font-semibold leading-snug">{s.noPeople}</h1>
        <Btn variant="accent" onClick={() => go('people')}>{s.addPerson}</Btn>
      </div>
    );
  }
  // No internet: offer a prepared SMS over the normal phone network, with the sent-messages warning first.
  const smsBox = (
    <div className="flex flex-col gap-3">
      <div className="text-[15px] text-ink-soft leading-normal">{s.smsSub}</div>
      <div role="note" className="flex gap-2.5 items-start p-3.5 rounded-2xl bg-accent-tint border-[1.5px] border-accent text-accent-ink text-[15px] font-semibold leading-snug">
        <AlertTriangle {...ico()} className="shrink-0" />{s.smsWarn}
      </div>
      <a href={smsHref(people.contacts.map((c) => c.phone), s.sosMsg + people.area)} className="min-h-16 rounded-2xl bg-accent text-white text-[18px] font-bold flex items-center justify-center gap-2 no-underline"><MessageSquare {...ico()} />{s.smsOpen}</a>
      <div className="grid grid-cols-2 gap-3">
        <CallTile label={s.call991} onClick={() => openCall('991')} />
        <CallTile label={s.call7711} onClick={() => openCall('7711')} />
      </div>
    </div>
  );
  if (!online && phase === 'count') {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <Title>{s.smsTitle}</Title>
        {smsBox}
      </div>
    );
  }
  if (phase === 'count' || phase === 'sending') {
    return (
      <div className="col animate-up flex-1 flex flex-col items-center py-6 gap-5">
        <div className="flex-1 flex flex-col items-center justify-center gap-6">
          <div className="animate-pulse-soft w-[180px] h-[180px] rounded-full bg-accent text-white flex items-center justify-center text-[80px] font-bold tabular-nums" aria-live="polite">{Math.max(left, 0)}</div>
          <h1 className="m-0 text-[20px] font-semibold text-center">{s.sending}</h1>
        </div>
        {phase === 'count' && <Btn big className="w-full text-[18px]" onClick={back}>{s.cancel}</Btn>}
      </div>
    );
  }
  if (phase === 'error') {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <h1 className="m-0 text-[20px] font-semibold leading-snug">{s.netError}</h1>
        <Btn variant="dark" onClick={() => { sent.current = false; setLeft(0); setPhase('count'); }}>{s.silentAlert}</Btn>
        {smsBox}
      </div>
    );
  }
  return (
    <div className="col animate-pop flex-1 flex flex-col justify-center py-6 gap-3.5">
      <div className="w-[72px] h-[72px] rounded-full bg-ink text-white flex items-center justify-center"><Check size={36} strokeWidth={1.75} aria-hidden /></div>
      <Title>{s.sent}</Title>
      <div className="text-[16px] text-ink-soft leading-normal">{s.sentSub}</div>
      <Card className="text-[16px] leading-normal">{s.sosMsg + people.area}</Card>
      {people.contacts.map((c) => (
        <div key={c.id} className="flex justify-between text-[16px] px-1"><span className="font-semibold">{c.name}</span><span className="text-ink-soft">{maskPhone(c.phone)}</span></div>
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
