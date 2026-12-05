import { Camera, FileText, KeyRound } from 'lucide-react';
import { ActionCard, ScreenHead } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';

export function SafeBox() {
  const { s } = useLang();
  const { go } = useNav();
  const { story, proofs } = useSession();
  return (
    <div className="col animate-up flex-1 flex flex-col justify-between py-6 gap-6">
      <ScreenHead title={s.safeTitle} sub={s.safeSub} listenId="safe" listen={[s.safeTitle, s.safeSub, s.myStory, s.proof, s.shareOnce, s.shareOnceSub].join('. ')} />
      <div className="flex flex-col gap-3">
        <ActionCard icon={FileText} title={s.myStory} sub={story ? s.storySaved : s.storyEmpty} onClick={() => go('story')} />
        <ActionCard icon={Camera} title={s.proof} sub={proofs.length ? proofs.length + s.proofN : s.proofEmpty} onClick={() => go('proof')} />
        <ActionCard primary icon={KeyRound} title={s.shareOnce} sub={s.shareOnceSub} onClick={() => go('share')} className="min-h-[88px]" />
      </div>
    </div>
  );
}
