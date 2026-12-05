import { GraduationCap, Lock, MessageSquareText, ShieldAlert, Smartphone, Timer, type LucideIcon } from 'lucide-react';
import { ListenButton } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useLang } from '../../lib/i18n/index.ts';

function Big({ icon: Icon, title, sub, onClick, accent }: { icon: LucideIcon; title: string; sub: string; onClick: () => void; accent?: boolean }) {
  return (
    <button
      type="button" onClick={onClick}
      className={accent
        ? 'min-h-[88px] rounded-2xl bg-accent text-white border-0 shadow-lg flex items-center gap-3 p-5 text-left hover:bg-accent-hover transition-colors'
        : 'min-h-[88px] rounded-2xl glass text-ink flex items-center gap-3 p-5 text-left hover:border-accent transition-colors'}
    >
      <span className={accent ? 'shrink-0 w-[52px] h-[52px] rounded-full bg-white/15 flex items-center justify-center' : 'shrink-0 w-12 h-12 rounded-full bg-accent-soft text-accent-ink flex items-center justify-center'}>
        <Icon size={accent ? 28 : 26} strokeWidth={1.8} aria-hidden />
      </span>
      <span className="flex flex-col gap-[3px]">
        <span className={accent ? 'text-[22px] font-bold' : 'text-[20px] font-bold'}>{title}</span>
        <span className={accent ? 'text-[14px] opacity-95' : 'text-[14px] text-muted'}>{sub}</span>
      </span>
    </button>
  );
}

function Tile({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="min-h-[64px] rounded-2xl glass flex items-center justify-center gap-3 text-[15px] font-semibold p-4 hover:border-accent transition-colors">
      <Icon size={22} strokeWidth={1.8} aria-hidden className="shrink-0 text-accent" />{label}
    </button>
  );
}

export function Home() {
  const { s } = useLang();
  const { go } = useNav();
  return (
    <div className="col animate-up flex flex-col pt-8 pb-8 gap-6">
      <div className="glass rounded-2xl p-5 flex flex-col gap-2">
        <div className="flex items-center justify-between"><span className="text-[16px] text-muted">{s.hello}</span><ListenButton id="home" text={[s.homeTitle, s.homeSub, s.helpNow, s.helpNowSub, s.talkHewan, s.talkHewanSub, s.keepSafe, s.keepSafeSub].join('. ')} /></div>
        <h1 className="m-0 text-[28px] sm:text-[32px] leading-tight font-bold tracking-[-0.5px]">{s.homeTitle}</h1>
        <p className="m-0 text-[16px] leading-normal text-muted">{s.homeSub}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Big accent icon={ShieldAlert} title={s.helpNow} sub={s.helpNowSub} onClick={() => go('help')} />
        <Big icon={MessageSquareText} title={s.talkHewan} sub={s.talkHewanSub} onClick={() => go('hewan')} />
        <Big icon={Lock} title={s.keepSafe} sub={s.keepSafeSub} onClick={() => go('safe')} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:col-span-3">
          <Tile icon={GraduationCap} label={s.learn} onClick={() => go('learn')} />
          <Tile icon={Timer} label={s.checkin} onClick={() => go('checkin')} />
          <Tile icon={Smartphone} label={s.instant} onClick={() => go('setup')} />
        </div>
      </div>
    </div>
  );
}
