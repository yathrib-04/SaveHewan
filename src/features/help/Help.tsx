import { MapPin } from 'lucide-react';
import { ListenButton } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';

export function peopleLabel(s: { alertsGoTo: string; noPeople: string }, names: string[]) {
  return names.length ? s.alertsGoTo + names.join(', ') : s.noPeople;
}

export function Help() {
  const { s } = useLang();
  const { go, openCall } = useNav();
  const { people } = useSession();
  return (
    <div className="col animate-up flex-1 flex flex-col justify-between py-6 gap-[18px]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-[28px] leading-tight font-bold">{s.helpTitle}</h2>
        <ListenButton id="help" text={[s.helpTitle, s.silentAlert, s.silentAlertSub, s.call991, s.call7711, s.findPlace].join('. ')} />
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => go('sos')} className="animate-pulse-ring min-h-[120px] rounded-[26px] bg-accent text-white border-0 flex flex-col justify-center gap-1.5 px-[22px] text-left">
          <span className="text-[24px] font-bold">{s.silentAlert}</span>
          <span className="text-[15px] opacity-95 leading-snug">{s.silentAlertSub}</span>
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => openCall('991')} className="min-h-[72px] rounded-[20px] bg-white border border-line text-[17px] font-bold">{s.call991}</button>
          <button type="button" onClick={() => openCall('7711')} className="min-h-[72px] rounded-[20px] bg-white border border-line text-[17px] font-bold">{s.call7711}</button>
        </div>
        <button type="button" onClick={() => go('finder')} className="min-h-16 rounded-[20px] bg-white border border-line text-[17px] font-semibold flex items-center gap-3 px-[18px] text-left">
          <MapPin size={22} strokeWidth={1.8} aria-hidden />{s.findPlace}
        </button>
        <button type="button" onClick={() => go('people')} className="min-h-14 bg-transparent border-0 text-[15px] font-semibold underline">
          {peopleLabel(s, people.contacts.map((c) => c.name))}
        </button>
      </div>
    </div>
  );
}
