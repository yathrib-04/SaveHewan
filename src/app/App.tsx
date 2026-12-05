import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { stopAudio, ToastProvider } from '../components/ui.tsx';
import { FirstSetup } from '../features/disguise/FirstSetup.tsx';
import { Weather } from '../features/disguise/Weather.tsx';
import { getKV, hasSetup, setKV, type Unlocked } from '../lib/db.ts';
import { LangContext, LI, strings, type Lang } from '../lib/i18n/index.ts';

// Pages that are not part of her app are split out, so her phone never downloads them.
const CentreScreen = lazy(() => import('../features/centre/Centre.tsx').then((m) => ({ default: m.CentreScreen })));
const UssdDemo = lazy(() => import('../features/ussd-demo/UssdDemo.tsx').then((m) => ({ default: m.UssdDemo })));
const UnlockedApp = lazy(() => import('./Unlocked.tsx'));
// The decoy code opens only this plain notes page: the SaveHewan chunk is never loaded for it.
const DecoyNotes = lazy(() => import('../features/disguise/DecoyNotes.tsx').then((m) => ({ default: m.DecoyNotes })));
const Insights = lazy(() => import('../features/insights/Insights.tsx').then((m) => ({ default: m.Insights })));
const HowItProtects = lazy(() => import('../features/protects/HowItProtects.tsx').then((m) => ({ default: m.HowItProtects })));

export function App() {
  const [lang, setLangState] = useState<Lang>('am');
  useEffect(() => { void getKV<Lang>('lang').then((l) => { if (l) setLangState(l); }); }, []);
  const setLang = useCallback((l: Lang) => { setLangState(l); void setKV('lang', l); }, []);
  const ctx = useMemo(() => ({ lang, setLang, s: strings(lang), L: LI[lang] }), [lang, setLang]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <LangContext.Provider value={ctx}>
      <ToastProvider>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Gate />} />
          {/* /learn is locked: Learn lives only inside the unlocked app. Visiting it goes back to the weather disguise. */}
          <Route path="/learn" element={<Navigate to="/" replace />} />
          <Route path="/centre" element={<CentreScreen />} />
          <Route path="/ussd-demo" element={<UssdDemo />} />
          <Route path="/how-it-protects" element={<HowItProtects />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </ToastProvider>
    </LangContext.Provider>
  );
}

/** Weather by default; SaveHewan only after her code. All in-app screens live at "/" (no URL trail). */
function Gate() {
  const [phase, setPhase] = useState<'loading' | 'setup' | 'weather'>('loading');
  const [unlocked, setUnlocked] = useState<Unlocked | null>(null);
  const [epoch, setEpoch] = useState(0);
  const navigate = useNavigate();

  const check = useCallback(() => { void hasSetup().then((ok) => setPhase(ok ? 'weather' : 'setup')); }, []);
  useEffect(check, [check]);

  const lock = useCallback(() => {
    stopAudio();
    setUnlocked(null);
    setEpoch((e) => e + 1); // remount everything: no decrypted data, chat or form state survives
    navigate('/', { replace: true });
    window.scrollTo(0, 0);
  }, [navigate]);

  if (phase === 'loading') return <div className="min-h-full bg-[#F8FAFC]" />;
  if (phase === 'setup') return <FirstSetup onDone={() => setPhase('weather')} />;
  if (!unlocked) return <Weather key={epoch} onUnlock={setUnlocked} onReset={check} />;
  if (unlocked.profile === 'b') {
    return (
      <Suspense fallback={<div className="min-h-full bg-[#F8FAFC]" />}>
        <DecoyNotes key={epoch} unlocked={unlocked} onExit={lock} />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<div className="min-h-full bg-bg" />}>
      <UnlockedApp key={epoch} unlocked={unlocked} onExit={lock} />
    </Suspense>
  );
}
