import { useEffect, useState } from 'react';
import { AlertTriangle, Check, MapPin, MessageSquareText } from 'lucide-react';
import { Btn, cx } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import type { GeoPoint } from '../../lib/backend/index.ts';
import { fill, useLang } from '../../lib/i18n/index.ts';
import { alertSmsText, smsHref } from '../../lib/offline.ts';

export const maskPhone = (p: string) => { const d = p.replace(/\D/g, ''); return d.length < 4 ? '••••' : d.slice(0, 2) + '•• ••• •' + d.slice(-2); };

/** Her real position from the phone (GPS where available). The browser asks her permission first. */
function getLocation(): Promise<GeoPoint | null> {
  return new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => res(null),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}

/**
 * Silent alert by SMS. Her own SMS app opens with her trusted people and a ready message: her
 * sub-city, plus a map link to her exact location if she allows it. She presses Send there.
 * No server, no data and no paid SMS service, so it works offline and nothing is simulated.
 * The location goes only into this SMS, never to our server.
 */
export function Sos() {
  const { s } = useLang();
  const { go, home, openCall, suspendHideLock } = useNav();
  const { people } = useSession();
  const contacts = people.contacts;
  const [useLoc, setUseLoc] = useState(true);
  /** undefined = still looking, null = not available (denied, no GPS, timeout). */
  const [fix, setFix] = useState<GeoPoint | null | undefined>(undefined);
  const [opened, setOpened] = useState<number[]>([]);

  useEffect(() => {
    if (!useLoc || fix !== undefined || !contacts.length) return;
    let dead = false;
    void getLocation().then((p) => { if (!dead) setFix(p); });
    return () => { dead = true; };
  }, [useLoc, fix, contacts.length]);

  if (!contacts.length) {
    return (
      <div className="col-narrow animate-up flex-1 flex flex-col justify-center py-6 gap-3.5">
        <div className="text-[20px] font-semibold leading-snug">{s.noPeople}</div>
        <Btn variant="accent" onClick={() => go('people')}>{s.addPerson}</Btn>
      </div>
    );
  }

  const msg = alertSmsText(s.smsAlertMsg, people.area, useLoc ? fix : null);
  const several = contacts.length > 1;
  // With several people she may need to come back and send one by one, so opening the SMS app
  // must not lock the app. With one person the normal lock applies: she comes back to the weather.
  const onOpen = (id?: number) => {
    if (several) suspendHideLock();
    if (id !== undefined) setOpened((o) => (o.includes(id) ? o : [...o, id]));
  };
  const locText = !useLoc ? s.preciseLocSub : fix === undefined ? s.smsLocWait : fix ? s.smsLocOk : s.smsLocNo;

  return (
    <div className="col-narrow animate-up flex-1 flex flex-col py-6 gap-3.5">
      <h2 className="m-0 text-[24px] font-bold leading-snug">{s.smsTitle}</h2>
      <div role="note" className="flex gap-2.5 items-start p-3.5 rounded-[16px] bg-accent-soft text-accent-ink text-[15px] font-semibold leading-snug">
        <AlertTriangle size={20} className="shrink-0 mt-px" aria-hidden />{s.smsWarn}
      </div>

      <label className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-[18px] glass min-h-14 cursor-pointer">
        <span className="flex items-start gap-2.5">
          <MapPin size={20} className="shrink-0 mt-0.5 text-accent" aria-hidden />
          <span className="flex flex-col gap-0.5">
            <span className="text-[16px] font-semibold">{s.smsLoc}</span>
            <span className="text-[13px] text-muted leading-snug" aria-live="polite">{locText}</span>
          </span>
        </span>
        <input type="checkbox" className="w-6 h-6 shrink-0 accent-[#C2410C]" checked={useLoc} onChange={(e) => setUseLoc(e.target.checked)} />
      </label>
      {useLoc && fix === null && (
        <button type="button" onClick={() => setFix(undefined)} className="self-start min-h-11 px-4 rounded-full border border-line2 bg-white text-[14px] font-semibold">{s.smsLocRetry}</button>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-[13px] text-muted">{s.smsPreview}</span>
        <div className="p-4 rounded-[18px] glass text-[16px] leading-normal break-words">{msg}</div>
      </div>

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

      <div className="grid grid-cols-2 gap-3 mt-1">
        <button type="button" onClick={() => openCall('991')} className="min-h-[60px] rounded-[18px] glass text-[16px] font-bold">{s.call991}</button>
        <button type="button" onClick={() => openCall('7711')} className="min-h-[60px] rounded-[18px] glass text-[16px] font-bold">{s.call7711}</button>
      </div>
      <Btn variant="dark" onClick={home}>{s.done}</Btn>
    </div>
  );
}
