import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Cloud, CloudOff, Phone } from 'lucide-react';
import { Btn, LangSwitch, Sheet, ico, stopAudio, useToast } from '../components/ui.tsx';
import { TibebBorder } from '../components/Tibeb.tsx';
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
      <div className="h-full flex flex-col bg-bg">
        {/* The woven band marks "inside the app"; the weather disguise never shows it. */}
        <TibebBorder variant="band" height={8} className="flex-none" />
        <header className="col flex-none h-16 flex items-center justify-between gap-2 border-b border-line bg-bg">
          {showBrand ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="font-bold text-[17px] sm:text-[19px] tracking-[-0.01em] truncate">SaveHewan<span className="text-accent">.</span></div>
              <LangSwitch />
            </div>
          ) : (
            <button type="button" onClick={back} aria-label={s.back} className="min-h-12 -ml-2 pl-1 pr-3 bg-transparent border-0 rounded-full text-[17px] font-semibold flex items-center gap-1 hover:bg-surface">
              <ChevronLeft {...ico()} />{s.back}
            </button>
          )}
          <div className="flex items-center gap-2 shrink-0">
            {!online && <span role="status" className="flex items-center gap-1 text-[13px] text-ink-soft"><CloudOff size={16} strokeWidth={1.75} aria-hidden />{s.offline}</span>}
            <button type="button" onClick={onExit} aria-label="Quick exit to weather" className="min-h-11 px-3 border-[1.5px] border-line bg-surface rounded-full flex items-center gap-1.5 text-[15px] font-semibold text-ink hover:border-ink-soft">
              <Cloud {...ico()} />{s.exit}
            </button>
          </div>
        </header>
        {session.profile === 'b' && DEMO && (
          <div className="col flex-none py-1.5 bg-surface border-b border-line text-ink-soft text-[12px]">
            Demo (?demo=1 only): decoy profile open. Silent alert: {session.decoyAlert === 'sent' ? 'sent' : session.decoyAlert === 'none' ? 'no trusted people saved in the real profile' : session.decoyAlert === 'failed' ? 'failed' : 'sending…'}
          </div>
        )}
        <main ref={scroller} className="flex-1 overflow-y-auto min-h-0 flex flex-col no-scrollbar">
          {screen === 'home' && <Home />}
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
          {screen === 'learn' && <LearnGame inApp />}
          {screen === 'setup' && <InstantSos />}
        </main>

        {call && (
          <Sheet onClose={() => setCall(null)} closeLabel={s.cancel}>
            <div className="text-[22px] font-bold leading-snug">{s.callWarnTitle}</div>
            <div className="text-[16px] text-ink-soft leading-normal">{s.callWarnBody}</div>
            <a href={`tel:${call}`} onClick={() => setCall(null)} className="min-h-16 rounded-2xl bg-ink text-white text-[18px] font-bold flex items-center justify-center gap-2 no-underline"><Phone {...ico()} />{s.callNow + call}</a>
            <Btn variant="accent" onClick={() => { setCall(null); go('sos'); }}>{s.useAlert}</Btn>
          </Sheet>
        )}

        {consent && !call && (
          <Sheet onClose={() => setConsentHidden(consent.id)} closeLabel={s.cancel}>
            <div className="text-[13px] text-ink-soft">SaveHewan</div>
            <div className="text-[22px] font-bold leading-snug">{fill(s.consentTitle, { c: centreName })}</div>
            <div className="text-[15px] text-ink-soft leading-normal">{s.consentBody}</div>
            <Btn variant="dark" big disabled={consentBusy} onClick={() => answer(true)}>{s.allow}</Btn>
            <Btn disabled={consentBusy} onClick={() => answer(false)}>{s.deny}</Btn>
          </Sheet>
        )}
      </div>
    </NavContext.Provider>
  );
}
