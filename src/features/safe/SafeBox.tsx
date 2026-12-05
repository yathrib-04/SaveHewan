import { Camera, FileText, KeyRound, type LucideIcon } from 'lucide-react';
import { ListenButton, cx } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';

function Row({ icon: Icon, title, sub, onClick, accent }: { icon: LucideIcon; title: string; sub: string; onClick: () => void; accent?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={cx('min-h-[88px] rounded-[22px] flex items-center gap-3.5 px-[18px] text-left', accent ? 'bg-accent text-white border-0' : 'bg-white text-ink border border-line')}>
      <span className={cx('shrink-0 w-[46px] h-[46px] rounded-full flex items-center justify-center', accent ? 'bg-white/15' : 'bg-soft')}><Icon size={24} strokeWidth={1.8} aria-hidden /></span>
      <span className="flex flex-col gap-[3px] flex-1"><span className="text-[19px] font-bold">{title}</span><span className={cx('text-[14px]', accent ? 'opacity-95' : 'text-muted')}>{sub}</span></span>
    </button>
  );
}

export function SafeBox() {
  const { s } = useLang();
  const { go } = useNav();
  const { story, proofs } = useSession();
  return (
    <div className="col animate-up py-6 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-[28px] font-bold">{s.safeTitle}</h2><ListenButton id="safe" text={[s.safeTitle, s.safeSub, s.myStory, s.proof, s.shareOnce, s.shareOnceSub].join('. ')} /></div>
      <p className="m-0 mb-1.5 text-[16px] text-muted leading-normal">{s.safeSub}</p>
      <Row icon={FileText} title={s.myStory} sub={story ? s.storySaved : s.storyEmpty} onClick={() => go('story')} />
      <Row icon={Camera} title={s.proof} sub={proofs.length ? proofs.length + s.proofN : s.proofEmpty} onClick={() => go('proof')} />
      <Row accent icon={KeyRound} title={s.shareOnce} sub={s.shareOnceSub} onClick={() => go('share')} />
    </div>
  );
}
