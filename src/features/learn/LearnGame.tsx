import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Btn, ListenButton, LangSwitch, cx } from '../../components/ui.tsx';
import { NavContext } from '../../app/nav.ts';
import { LEVELS, TOPICS, type TopicKey } from '../../lib/content.ts';
import { getKV, setKV } from '../../lib/db.ts';
import { fill, useLang, type Strings } from '../../lib/i18n/index.ts';
import { Celebration } from './Celebration.tsx';
import { LevelComplete } from './LevelComplete.tsx';
import { ALL_LEVELS, canOpenLevel, hasCertificate, normaliseLevels } from './progress.ts';
import { DEMO } from '../../lib/demo.ts';

type View = { v: 'path' } | { v: 'level'; n: number } | { v: 'final' } | { v: 'topic'; k: TopicKey };
const TOPIC_LABEL: Record<TopicKey, keyof Strings> = { signs: 'tpSigns', friend: 'tpFriend', plan: 'tpPlan', online: 'tpOnline', rights: 'tpRights' };
const ALIGN = ['self-start', 'self-center', 'self-end', 'self-center', 'self-start'];
async function loadCompleted(): Promise<number[]> {
  const list = await getKV<number[]>('learnLevels');
  if (Array.isArray(list)) return normaliseLevels(list);
  const old = await getKV<number>('learn'); // v1 kept only "highest level done"
  return typeof old === 'number' ? ALL_LEVELS.filter((n) => n <= old) : [];
}

/** Awareness game. Progress (not sensitive) is kept on the device. Also reachable from the weather page. */
export function LearnGame({ inApp, registerBack }: { inApp?: boolean; registerBack?: (fn: (() => boolean) | null) => void }) {
  const { s, L } = useLang();
  const nav = useContext(NavContext);
  const [completed, setCompleted] = useState<number[]>([]);
  const [view, setView] = useState<View>({ v: 'path' });
  const [hist, setHist] = useState<View[]>([]);

  useEffect(() => { void loadCompleted().then(setCompleted); }, []);
  const saveCompleted = (list: number[]) => {
    const next = normaliseLevels(list);
    setCompleted(next); void setKV('learnLevels', next);
  };
  const certificate = hasCertificate(completed);
  const open = (next: View) => { setHist((h) => [...h, view]); setView(next); window.scrollTo(0, 0); };
  const goBack = useCallback((): boolean => {
    if (!hist.length) return false;
    setView(hist[hist.length - 1]);
    setHist(hist.slice(0, -1));
    return true;
  }, [hist]);

  useEffect(() => {
    const set = inApp && nav ? nav.setBackOverride : registerBack;
    if (!set) return;
    set(goBack);
    return () => set(null);
  }, [inApp, nav, registerBack, goBack]);

  const body = (() => {
    // Guards: a locked level or the certificate can never be shown out of order, whatever set the view.
    if (view.v === 'level' && canOpenLevel(completed, view.n)) {
      const n = view.n;
      const after = [...completed, n];
      return <LevelPlay key={n} n={n} onComplete={() => saveCompleted(after)}
        onNext={() => {
          if (hasCertificate(after)) { setHist([{ v: 'path' }]); setView({ v: 'final' }); }
          else if (n < ALL_LEVELS.length && canOpenLevel(after, n + 1)) setView({ v: 'level', n: n + 1 });
          else { setHist([]); setView({ v: 'path' }); }
        }} />;
    }
    if (view.v === 'final' && certificate) {
      return <Celebration onTopic={(k) => open({ v: 'topic', k })} onPlayAgain={() => { saveCompleted([]); setHist([]); setView({ v: 'path' }); }} />;
    }
    if (view.v === 'topic') {
      return (
        <div className="col animate-up py-6 flex flex-col gap-3">
          <h2 className="m-0 text-[26px] font-bold">{s[TOPIC_LABEL[view.k]]}</h2>
          {TOPICS[view.k][L].map(([title, text], i) => (
            <div key={i} className="flex gap-3.5 p-4 rounded-[18px] bg-white border border-line">
              <span className="shrink-0 w-[30px] h-[30px] rounded-full bg-ink text-white text-[14px] font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex flex-col gap-1"><span className="text-[17px] font-bold">{title}</span><span className="text-[15px] leading-normal text-[#3F3B37]">{text}</span></div>
            </div>
          ))}
          {view.k === 'rights' && <div className="text-[12px] text-muted leading-normal p-3 border border-dashed border-line2 rounded-[14px]">Draft: our legal lead writes and checks this page from current Ethiopian law before launch.</div>}
        </div>
      );
    }
    return (
      <div className="col animate-up py-6 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-[28px] font-bold">{s.learn}</h2><ListenButton id="learn" text={`${s.learn}. ${s.lgSub}`} /></div>
        <p className="m-0 text-[16px] text-muted leading-normal">{s.lgSub}</p>
        <div className="flex flex-col py-1.5 max-w-[420px] w-full mx-auto">
          {LEVELS.map((lv, i) => {
            const n = i + 1; const isDone = completed.includes(n); const isOpen = !isDone && canOpenLevel(completed, n); const lock = !isDone && !isOpen;
            return (
              <div key={n} className="flex flex-col">
                <button type="button" disabled={lock} onClick={() => open({ v: 'level', n })} aria-label={`${s.level} ${n}`}
                  className={cx('w-[236px] min-h-[76px] rounded-[22px] flex items-center gap-3 px-3.5 text-left', ALIGN[i],
                    isOpen ? 'bg-accent text-white border-0' : 'bg-white border border-line', lock ? 'text-[#8A857F]' : !isOpen && 'text-ink')}>
                  <span className={cx('shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-[18px] font-bold',
                    isOpen ? 'bg-white/20 text-white' : isDone ? 'bg-ink text-white' : 'bg-soft text-[#8A857F]')}>{n}</span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[12px] opacity-85">{s.level} {n} · {isDone ? s.doneL : lock ? s.locked : s.playL}</span>
                    <span className="text-[16px] font-bold leading-tight">{lv.name[L]}</span>
                  </span>
                </button>
                {i < 4 && <div className="w-0.5 h-[22px] bg-line2 self-center" aria-hidden />}
              </div>
            );
          })}
        </div>
        {certificate && <Btn variant="accent" onClick={() => open({ v: 'final' })}>{s.myCert}</Btn>}
        {DEMO && !certificate && (
          <button type="button" onClick={() => { saveCompleted(ALL_LEVELS); open({ v: 'final' }); }} className="min-h-11 rounded-[14px] border border-dashed border-line2 bg-transparent text-muted text-[13px]">Demo: mark all 5 levels done</button>
        )}
      </div>
    );
  })();

  return body;
}

function LevelPlay({ n, onComplete, onNext }: { n: number; onComplete: () => void; onNext: () => void }) {
  const { s, L } = useLang();
  const lv = LEVELS[n - 1];
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [complete, setComplete] = useState(false);
  const q = lv.qs[qi];
  const right = picked !== null && picked === q.c;
  const kicker = `${s.level} ${n} · ${lv.name[L]}`;

  if (complete) {
    return (
      <div className="col flex-1 pt-6 flex flex-col overflow-x-clip">
        <div className="flex-1"><LevelComplete title={fill(s.lvDone, { n })} kicker={kicker} /></div>
        <Footer><Btn variant="accent" big className="w-full text-[18px]" style={{ animation: 'up .4s ease-out 1.7s both' }} onClick={onNext}>{n >= 5 ? s.seeCert : s.nextLevel}</Btn></Footer>
      </div>
    );
  }

  return (
    <div className="col animate-up flex-1 pt-6 flex flex-col">
      <div className="flex-1 flex flex-col gap-3.5 pb-4">
        <div className="flex justify-between items-center"><span className="text-[14px] font-semibold text-accent">{kicker}</span><span className="text-[14px] text-muted">{qi + 1} / {lv.qs.length}</span></div>
        <div className="h-1.5 rounded bg-[#ECE8E2] overflow-hidden"><div className="h-1.5 bg-accent rounded transition-[width]" style={{ width: `${Math.round(((qi + (right ? 1 : 0)) / lv.qs.length) * 100)}%` }} /></div>
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <h2 className="m-0 text-[24px] leading-snug font-bold">{q.q[L]}</h2>
          <ListenButton id={`quiz-${n}-${qi + 1}`} text={[q.q[L], ...q.opts.map((o) => o[L]), ...(picked !== null ? [q.e[L]] : [])].join('. ')} />
        </div>
        {q.opts.map((o, i) => {
          const chosen = picked === i; const ok = chosen && i === q.c; const bad = chosen && i !== q.c;
          return (
            <button key={i} type="button" onClick={() => { if (!right) setPicked(i); }}
              className={cx('min-h-16 rounded-[18px] border-2 text-[17px] font-semibold text-left px-[18px] py-2.5 leading-snug',
                ok ? 'bg-ink text-white border-ink' : bad ? 'bg-accent-soft text-ink border-accent' : 'bg-white text-ink border-line')}>
              {o[L]}
            </button>
          );
        })}
        {picked !== null && (
          <div role="status" className={cx('animate-pop px-4 py-3.5 rounded-2xl text-[15px] leading-normal', right ? 'bg-chip' : 'bg-accent-soft')}>
            <b>{right ? s.correct : s.wrong}</b> {q.e[L]}
          </div>
        )}
      </div>
      {/* Pinned to the bottom of the screen: always visible, enabled once the answer is right. */}
      <Footer>
        <Btn variant="dark" big className="w-full text-[18px]" disabled={!right} onClick={() => {
          if (qi + 1 < lv.qs.length) { setQi(qi + 1); setPicked(null); return; }
          onComplete(); setComplete(true);
        }}>{s.next}</Btn>
      </Footer>
    </div>
  );
}

/** Sticks to the bottom of whichever element scrolls (the app's main area, or the page on /learn). */
function Footer({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-10 bg-bg pt-3 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-10px_14px_-10px_rgba(34,34,38,.12)]">{children}</div>;
}

/** /learn — the same game without the secret code. Nothing here reveals the private app. */
export function PublicLearn() {
  const { s } = useLang();
  const navigate = useNavigate();
  const inner = useRef<(() => boolean) | null>(null);
  const register = useCallback((fn: (() => boolean) | null) => { inner.current = fn; }, []);
  useEffect(() => { document.title = 'Weather'; }, []);
  return (
    <div className="min-h-[100dvh] flex flex-col bg-bg">
      <header className="col flex-none h-[60px] flex items-center justify-between border-b border-[#ECE8E2]">
        <button type="button" onClick={() => { if (!inner.current?.()) navigate('/', { replace: true }); }} className="h-11 px-2.5 bg-transparent border-0 text-[16px] font-medium flex items-center gap-1">
          <ChevronLeft size={22} aria-hidden />{s.back}
        </button>
        <LangSwitch />
      </header>
      <LearnGame registerBack={register} />
    </div>
  );
}
