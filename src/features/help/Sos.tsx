import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Btn, DemoNote } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import type { GeoPoint } from '../../lib/backend/index.ts';
import { useLang } from '../../lib/i18n/index.ts';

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
  const { go, back, home } = useNav();
  const { people, api } = useSession();
  const [left, setLeft] = useState(5);
  const [phase, setPhase] = useState<'count' | 'sending' | 'done' | 'error'>('count');
  const [simulated, setSimulated] = useState(false);
  const sent = useRef(false);
  const none = people.contacts.length === 0;

  useEffect(() => {
    if (none || phase !== 'count') return;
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
  }, [left, phase, none, people, api, lang]);

  if (none) {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[20px] font-semibold leading-snug">{s.noPeople}</div>
        <Btn variant="accent" onClick={() => go('people')}>{s.addPerson}</Btn>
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
        <Btn variant="accent" onClick={() => { sent.current = false; setLeft(0); setPhase('count'); }}>{s.silentAlert}</Btn>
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
