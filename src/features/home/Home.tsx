import { GraduationCap, Lock, MessageSquareText, ShieldAlert, Smartphone, Timer } from 'lucide-react';
import { ActionCard, IconTile, ListenButton } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useLang } from '../../lib/i18n/index.ts';

export function Home() {
  const { s } = useLang();
  const { go } = useNav();
  return (
    <div className="col animate-up flex-1 flex flex-col justify-between pt-6 pb-6 gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[16px] text-ink-soft">{s.hello}</span>
          <ListenButton id="home" text={[s.homeTitle, s.homeSub, s.helpNow, s.helpNowSub, s.talkHewan, s.talkHewanSub, s.keepSafe, s.keepSafeSub].join('. ')} />
        </div>
        <h1 className="m-0 text-[28px] sm:text-[32px] leading-[1.2] font-bold tracking-[-0.01em]">{s.homeTitle}</h1>
        <p className="m-0 text-[16px] leading-normal text-ink-soft">{s.homeSub}</p>
      </div>
      {/* Main actions sit in the lower half, in thumb reach. */}
      <div className="flex flex-col gap-3">
        <ActionCard primary trim size="lg" icon={ShieldAlert} title={s.helpNow} sub={s.helpNowSub} onClick={() => go('help')} />
        <ActionCard trim size="lg" icon={MessageSquareText} title={s.talkHewan} sub={s.talkHewanSub} onClick={() => go('hewan')} />
        <ActionCard trim size="lg" icon={Lock} title={s.keepSafe} sub={s.keepSafeSub} onClick={() => go('safe')} />
        <div className="grid grid-cols-3 gap-3">
          <IconTile icon={GraduationCap} onClick={() => go('learn')}>{s.learn}</IconTile>
          <IconTile icon={Timer} onClick={() => go('checkin')}>{s.checkin}</IconTile>
          <IconTile icon={Smartphone} onClick={() => go('setup')}>{s.instant}</IconTile>
        </div>
      </div>
    </div>
  );
}
