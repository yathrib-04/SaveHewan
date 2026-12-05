import { MapPin, Phone, ShieldAlert, Users } from 'lucide-react';
import { ActionCard, ListenButton, Title, ico } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';

export function peopleLabel(s: { alertsGoTo: string; noPeople: string }, names: string[]) {
  return names.length ? s.alertsGoTo + names.join(', ') : s.noPeople;
}

export function CallTile({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="min-h-[72px] rounded-2xl bg-surface border-[1.5px] border-line text-[17px] font-bold flex items-center justify-center gap-2 px-3 hover:border-accent hover:bg-accent-tint transition-colors duration-200">
      <Phone {...ico()} className="text-accent shrink-0" />{label}
    </button>
  );
}

export function Help() {
  const { s } = useLang();
  const { go, openCall } = useNav();
  const { people } = useSession();
  return (
    <div className="col animate-up flex-1 flex flex-col justify-between py-6 gap-6">
      <div className="flex items-start justify-between gap-3">
        <Title>{s.helpTitle}</Title>
        <ListenButton id="help" text={[s.helpTitle, s.silentAlert, s.silentAlertSub, s.call991, s.call7711, s.findPlace].join('. ')} className="mt-1" />
      </div>
      <div className="flex flex-col gap-3">
        <ActionCard primary icon={ShieldAlert} title={s.silentAlert} sub={s.silentAlertSub} onClick={() => go('sos')} className="min-h-[88px]" />
        <div className="grid grid-cols-2 gap-3">
          <CallTile label={s.call991} onClick={() => openCall('991')} />
          <CallTile label={s.call7711} onClick={() => openCall('7711')} />
        </div>
        <ActionCard icon={MapPin} title={s.findPlace} onClick={() => go('finder')} />
        {/* Kept as an underlined text link: it is a setting, not a main action. */}
        <button type="button" onClick={() => go('people')} className="underline underline-offset-4 min-h-12 bg-transparent border-0 rounded-xl text-[16px] font-semibold flex items-center justify-center gap-2 text-ink">
          <Users {...ico()} className="text-ink-soft shrink-0" />{peopleLabel(s, people.contacts.map((c) => c.name))}
        </button>
      </div>
    </div>
  );
}
