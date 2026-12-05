import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Cloud, CloudOff } from 'lucide-react';
import { Btn, LangSwitch, Sheet, stopAudio, useToast } from '../components/ui.tsx';
import { CheckinScreen } from '../features/checkin/Checkin.tsx';
import { Finder } from '../features/help/Finder.tsx';
import { Help } from '../features/help/Help.tsx';
import { PeopleScreen } from '../features/help/People.tsx';
import { Sos } from '../features/help/Sos.tsx';
import { Hewan } from '../features/hewan/Hewan.tsx';
import { Home } from '../features/home/Home.tsx';
import { LearnGame } from '../features/learn/LearnGame.tsx';
import { ProofScreen } from '../features/safe/Proof.tsx';
import { SafeBox } from '../features/safe/SafeBox.tsx';
import { ShareScreen } from '../features/safe/Share.tsx';
import { StoryScreen } from '../features/safe/Story.tsx';
import { InstantSos } from '../features/setup/InstantSos.tsx';
import { fill, useLang } from '../lib/i18n/index.ts';
import { NavContext, type Nav, type NavParams, type ScreenName } from './nav.ts';
import { useSession } from './session.tsx';
import { DEMO } from '../lib/demo.ts';
import { useOnline } from '../lib/offline.ts';
import { HeroVideo } from '../components/HeroVideo.tsx';

const IDLE_MS = 2 * 60 * 1000;

export function AppShell({ onExit }: { onExit: () => void }) {
  const { s, L } = useLang();
  const session = useSession();
  const toast = useToast();
  const [screen, setScreen] = useState<ScreenName>('home');
  const [hist, setHist] = useState<ScreenName[]>([]);
  const [params, setParams] = useState<NavParams>({});
  const [call, setCall] = useState<'991' | '7711' | null>(null);
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentHidden, setConsentHidden] = useState<string | null>(null);
  const backOverride = useRef<(() => boolean) | null>(null);
  const hideSuspended = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const online = useOnline();

  const go = useCallback((next: ScreenName, p: NavParams = {}) => {
    backOverride.current = null;
    setParams(p);
    setHist((h) => [...h, screen].slice(-20));
    setScreen(next);
    setCall(null);
    scroller.current?.scrollTo(0, 0);
  }, [screen]);
  const back = useCallback(() => {
    if (backOverride.current?.()) return;
    backOverride.current = null;
    const c = [...hist];
    let prev = c.pop() ?? 'home';
    while (prev === 'sos') prev = c.pop() ?? 'home';
    setHist(c);
    setParams({});
    setScreen(prev);
    scroller.current?.scrollTo(0, 0);
  }, [hist]);
  const home = useCallback(() => { backOverride.current = null; setHist([]); setParams({}); setScreen('home'); }, []);

  // Navigating away stops any Listen playback.
  useEffect(() => stopAudio, [screen]);

  // Auto-lock: 2 minutes without a touch, or the moment the page is hidden.
  useEffect(() => {
    let t = setTimeout(onExit, IDLE_MS);
    const bump = () => { clearTimeout(t); t = setTimeout(onExit, IDLE_MS); };
    const onHide = () => { if (document.visibilityState === 'hidden' && Date.now() > hideSuspended.current) onExit(); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'input'] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', onHide);
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, bump, { capture: true })); document.removeEventListener('visibilitychange', onHide); };
  }, [onExit]);

  const nav: Nav = useMemo(() => ({
    screen, params, go, back, home, exit: onExit,
    openCall: (n) => setCall(n),
    setBackOverride: (fn) => { backOverride.current = fn; },
    suspendHideLock: () => { hideSuspended.current = Date.now() + 60_000; },
  }), [screen, params, go, back, home, onExit]);

  // The file picker returns focus: resume normal auto-lock shortly after.
  useEffect(() => {
    const f = () => { if (hideSuspended.current) setTimeout(() => { hideSuspended.current = 0; }, 1500); };
    window.addEventListener('focus', f);
    return () => window.removeEventListener('focus', f);
  }, []);

  const consent = session.consentFor && consentHidden !== session.consentFor.id ? session.consentFor : null;
  const centreName = consent?.names[L] ?? '';

  const answer = async (yes: boolean) => {
    if (!consent) return;
    setConsentBusy(true);
    try {
      await session.respondConsent(consent, yes);
      if (yes && screen !== 'share') go('share');
    } catch { toast(s.netError); } finally { setConsentBusy(false); }
  };

  const showBrand = screen === 'home';
  return (
    <NavContext.Provider value={nav}>
      <div className="relative h-full flex flex-col bg-bg">
        {/* Clear background video on every in-app screen except the Learn game. */}
        {screen !== 'learn' && <HeroVideo />}
        <header className="relative z-10 col flex-none h-[60px] flex items-center justify-between border-b border-[#ECE8E2] bg-white/70 backdrop-blur-xl">
          {showBrand ? (
            <div className="flex items-center gap-2.5 pl-1">
              <div className="font-bold text-[18px] tracking-[-0.3px]">SaveHewan<span className="text-accent">.</span></div>
              <LangSwitch />
            </div>
          ) : (
            <button type="button" onClick={back} aria-label={s.back} className="h-11 px-2.5 bg-transparent border-0 text-[16px] font-medium flex items-center gap-1">
              <ChevronLeft size={22} aria-hidden />{s.back}
            </button>
          )}
          <div className="flex items-center gap-2">
          {!online && <span role="status" className="flex items-center gap-1 text-[12px] text-muted"><CloudOff size={15} aria-hidden />{s.offline}</span>}
          <button type="button" onClick={onExit} aria-label="Quick exit to weather" className="h-11 px-3.5 border border-line2 bg-white rounded-full flex items-center gap-1.5 text-[14px] font-semibold">
            <Cloud size={18} strokeWidth={1.8} aria-hidden />{s.exit}
          </button>
          </div>
        </header>
        {session.profile === 'b' && DEMO && (
          <div className="col flex-none py-1.5 bg-chip text-muted text-[11px]">
            Demo (?demo=1 only): decoy profile open. Silent alert: {session.decoyAlert === 'sent' ? 'sent' : session.decoyAlert === 'none' ? 'no trusted people saved in the real profile' : session.decoyAlert === 'failed' ? 'failed' : 'sending…'}
          </div>
        )}
        <main ref={scroller} className="relative z-10 flex-1 overflow-y-auto min-h-0 flex flex-col no-scrollbar">
          {screen === 'home' && <Home />}
          {screen === 'learn' && <LearnGame inApp />}
          {/* Inner screens sit on one frosted-glass panel over the clear video, so all text stays readable. */}
          {screen !== 'home' && screen !== 'learn' && (
            <div className="col flex-1 flex flex-col pt-4 pb-4">
              <div className="glass rounded-2xl flex-1 flex flex-col">
              {screen === 'help' && <Help />}
              {screen === 'sos' && <Sos />}
              {screen === 'people' && <PeopleScreen />}
              {screen === 'finder' && <Finder />}
              {screen === 'hewan' && <Hewan />}
              {screen === 'safe' && <SafeBox />}
              {screen === 'story' && <StoryScreen />}
              {screen === 'proof' && <ProofScreen />}
              {screen === 'share' && <ShareScreen />}
              {screen === 'checkin' && <CheckinScreen />}
              {screen === 'setup' && <InstantSos />}
              </div>
            </div>
          )}
        </main>

        {call && (
          <Sheet onClose={() => setCall(null)} closeLabel={s.cancel}>
            <div className="text-[22px] font-bold leading-snug">{s.callWarnTitle}</div>
            <div className="text-[16px] text-muted leading-normal">{s.callWarnBody}</div>
            <a href={`tel:${call}`} onClick={() => setCall(null)} className="min-h-[60px] rounded-[18px] bg-ink text-white text-[18px] font-bold flex items-center justify-center no-underline">{s.callNow + call}</a>
            <Btn variant="accent" onClick={() => { setCall(null); go('sos'); }}>{s.useAlert}</Btn>
          </Sheet>
        )}

        {consent && !call && (
          <Sheet onClose={() => setConsentHidden(consent.id)} closeLabel={s.cancel}>
            <div className="text-[13px] text-muted">SaveHewan</div>
            <div className="text-[22px] font-bold leading-snug">{fill(s.consentTitle, { c: centreName })}</div>
            <div className="text-[15px] text-muted leading-normal">{s.consentBody}</div>
            <Btn variant="dark" big disabled={consentBusy} onClick={() => answer(true)}>{s.allow}</Btn>
            <Btn disabled={consentBusy} onClick={() => answer(false)}>{s.deny}</Btn>
          </Sheet>
        )}
      </div>
    </NavContext.Provider>
  );
}
