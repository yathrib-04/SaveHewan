import { useState } from 'react';
import { ChevronDown, MapPin, Phone } from 'lucide-react';
import { ListenButton } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { VERIFIED_SERVICES } from '../../lib/content.ts';

export function peopleLabel(s: { alertsGoTo: string; noPeople: string }, names: string[]) {
  return names.length ? s.alertsGoTo + names.join(', ') : s.noPeople;
}

export function Help() {
  const { s, L } = useLang();
  const [more, setMore] = useState(false);
  const { go, openCall } = useNav();
  const { people } = useSession();
  return (
    <div className="col animate-up flex flex-col py-8 gap-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-[28px] leading-tight font-bold">{s.helpTitle}</h2>
        <ListenButton id="help" text={[s.helpTitle, s.silentAlert, s.silentAlertSub, s.call991, s.call7711, s.findPlace, s.moreSupport, ...VERIFIED_SERVICES.map((v) => `${v.name[L]}, ${v.what[L]}, ${v.display}`)].join('. ')} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button type="button" onClick={() => go('sos')} className="animate-pulse-ring md:row-span-2 min-h-[120px] rounded-2xl bg-accent text-white border-0 shadow-lg flex flex-col justify-center gap-1.5 p-5 text-left hover:bg-accent-hover transition-colors">
          <span className="text-[24px] font-bold">{s.silentAlert}</span>
          <span className="text-[15px] opacity-95 leading-snug">{s.silentAlertSub}</span>
        </button>
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => openCall('991')} className="min-h-[72px] rounded-2xl glass text-[17px] font-bold hover:border-accent">{s.call991}</button>
          <button type="button" onClick={() => openCall('7711')} className="min-h-[72px] rounded-2xl glass text-[17px] font-bold hover:border-accent">{s.call7711}</button>
        </div>
        <button type="button" onClick={() => go('finder')} className="min-h-16 rounded-2xl glass text-[17px] font-semibold flex items-center gap-3 p-4 text-left hover:border-accent">
          <MapPin size={22} strokeWidth={1.8} aria-hidden className="shrink-0 text-accent" />{s.findPlace}
        </button>
        <div className="md:col-span-2 flex flex-col gap-3">
          <button type="button" onClick={() => setMore(!more)} aria-expanded={more} aria-controls="more-support"
            className="self-start min-h-11 px-4 rounded-full glass text-[15px] font-semibold flex items-center gap-2 hover:border-accent">
            {s.moreSupport}<ChevronDown size={18} aria-hidden className={more ? 'rotate-180 transition-transform' : 'transition-transform'} />
          </button>
          {more && <div id="more-support" className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {VERIFIED_SERVICES.map((v) => (
              <button key={v.id} type="button" onClick={() => openCall(v.tel)} className="min-h-16 rounded-2xl glass flex items-center gap-3 p-4 text-left hover:border-accent">
                <Phone size={20} strokeWidth={1.8} aria-hidden className="shrink-0 text-accent" />
                <span className="flex flex-col min-w-0 grow"><span className="text-[16px] font-bold">{v.name[L]}</span><span className="text-[14px] text-muted">{v.what[L]}</span></span>
                <span className="text-[16px] font-bold whitespace-nowrap">{v.display}</span>
              </button>
            ))}
          </div>}
        </div>
        <button type="button" onClick={() => go('people')} className="md:col-span-2 min-h-12 bg-transparent border-0 text-[15px] font-semibold underline">
          {peopleLabel(s, people.contacts.map((c) => c.name))}
        </button>
      </div>
    </div>
  );
}
