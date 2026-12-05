import { GraduationCap, Lock, MessageSquareText, Scale, ShieldAlert, Smartphone, Timer, type LucideIcon } from 'lucide-react';
import { ListenButton } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useLang } from '../../lib/i18n/index.ts';

/** One action card: frosted glass over the background video, or solid burnt orange for Help now. */
function Card({ icon: Icon, title, sub, onClick, accent }: { icon: LucideIcon; title: string; sub?: string; onClick: () => void; accent?: boolean }) {
  return (
    <button
      type="button" onClick={onClick}
      className={accent
        ? 'min-h-[72px] rounded-2xl bg-accent text-white border border-accent shadow-xl flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-accent-hover transition-colors'
        : 'min-h-[72px] rounded-2xl glass text-[#111827] flex items-center gap-3.5 px-4 py-3.5 text-left hover:border-accent transition-colors'}
    >
      <span className={accent ? 'shrink-0 w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center' : 'shrink-0 w-10 h-10 rounded-xl bg-accent-soft/80 text-accent flex items-center justify-center'}>
        <Icon size={21} strokeWidth={1.8} aria-hidden />
      </span>
      <span className="flex flex-col gap-0.5 min-w-0">
        <span className="text-[17px] font-bold leading-snug">{title}</span>
        {sub && <span className={accent ? 'text-[13px] text-white/95' : 'text-[13px] text-[#374151]'}>{sub}</span>}
      </span>
    </button>
  );
}

export function Home() {
  const { s } = useLang();
  const { go } = useNav();
  return (
    <div className="col animate-up flex flex-col pt-5 pb-8 gap-4">
      <div className="glass rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[13px] font-semibold uppercase tracking-[0.6px] text-accent">{s.hello}</span>
          <h1 className="m-0 text-[26px] sm:text-[30px] leading-tight font-bold tracking-[-0.5px] text-[#111827]">{s.homeTitle}</h1>
          <p className="m-0 text-[15px] leading-normal text-[#374151]">{s.homeSub}</p>
        </div>
        <ListenButton id="home" text={[s.homeTitle, s.homeSub, s.helpNow, s.helpNowSub, s.talkHewan, s.talkHewanSub, s.keepSafe, s.keepSafeSub].join('. ')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <Card accent icon={ShieldAlert} title={s.helpNow} sub={s.helpNowSub} onClick={() => go('help')} />
        <Card icon={MessageSquareText} title={s.talkHewan} sub={s.talkHewanSub} onClick={() => go('hewan')} />
        <Card icon={Lock} title={s.keepSafe} sub={s.keepSafeSub} onClick={() => go('safe')} />
        <Card icon={GraduationCap} title={s.learn} onClick={() => go('learn')} />
        <Card icon={Timer} title={s.checkin} onClick={() => go('checkin')} />
        <Card icon={Smartphone} title={s.instant} onClick={() => go('setup')} />
        <Card icon={Scale} title={s.tpRights} onClick={() => go('learn', { topic: 'rights' })} />
      </div>
    </div>
  );
}
