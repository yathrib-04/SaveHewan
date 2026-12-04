import { ChevronRight } from 'lucide-react';
import type { TopicKey } from '../../lib/content.ts';
import { useLang, type Strings } from '../../lib/i18n/index.ts';

const COLORS = ['#C2410C', '#222226', '#EAB308', '#2563EB', '#16A34A', '#DB2777'];
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: ((i * 37) % 100) + '%', w: 6 + (i % 3) * 3, h: 10 + (i % 4) * 3, c: COLORS[i % COLORS.length],
  dur: (3 + (i % 5) * 0.6).toFixed(1) + 's', delay: ((i % 7) * 0.35).toFixed(2) + 's',
}));
const TOPICS: [TopicKey, keyof Strings][] = [['signs', 'tpSigns'], ['friend', 'tpFriend'], ['plan', 'tpPlan'], ['online', 'tpOnline'], ['rights', 'tpRights']];

/** After level 5: confetti, party popper, and the girl holding her certificate (original SVG from the prototype). */
export function Celebration({ onTopic, onPlayAgain }: { onTopic: (k: TopicKey) => void; onPlayAgain: () => void }) {
  const { s } = useLang();
  return (
    <div className="col flex-1 relative py-6 flex flex-col gap-4 overflow-hidden">
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        {CONFETTI.map((c, i) => (
          <span key={i} className="absolute -top-[30px] rounded-sm" style={{ left: c.left, width: c.w, height: c.h, background: c.c, animation: `fall ${c.dur} linear ${c.delay} infinite` }} />
        ))}
      </div>
      <div className="animate-pop relative flex flex-col items-center gap-2.5 text-center">
        <div className="flex items-end gap-1">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Party popper">
            <path d="M10 56l14-34 20 20z" fill="#C2410C" stroke="#222226" strokeWidth="2" /><path d="M17 40l8 8M20 32l12 12" stroke="#F8F7F5" strokeWidth="2" />
            <path d="M34 18c2-6 8-8 12-6M44 30c6-2 10 2 10 6M40 10l2-4M52 20l5-2M50 10l3-3" stroke="#222226" strokeWidth="2.4" />
            <circle cx="30" cy="10" r="2.4" fill="#2563EB" /><circle cx="56" cy="30" r="2.4" fill="#16A34A" /><circle cx="46" cy="6" r="2" fill="#EAB308" />
          </svg>
          <svg width="170" height="190" viewBox="0 0 170 190" role="img" aria-label="A smiling girl holding her certificate">
            <circle cx="85" cy="58" r="44" fill="#2B1B14" /><circle cx="52" cy="46" r="18" fill="#2B1B14" /><circle cx="118" cy="46" r="18" fill="#2B1B14" /><circle cx="85" cy="24" r="20" fill="#2B1B14" />
            <ellipse cx="85" cy="66" rx="27" ry="31" fill="#8D5A3B" />
            <circle cx="75" cy="62" r="3" fill="#2B1B14" /><circle cx="95" cy="62" r="3" fill="#2B1B14" />
            <path d="M74 77c6 7 16 7 22 0" stroke="#2B1B14" strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="68" cy="72" r="4" fill="#C2410C" opacity=".35" /><circle cx="102" cy="72" r="4" fill="#C2410C" opacity=".35" />
            <rect x="78" y="94" width="14" height="10" fill="#8D5A3B" />
            <path d="M44 190c0-48 18-86 41-86s41 38 41 86z" fill="#C2410C" />
            <path d="M60 128l-18 18 18 10M110 128l18 18-18 10" stroke="#8D5A3B" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="46" y="136" width="78" height="46" rx="4" fill="#FFFFFF" stroke="#222226" strokeWidth="2.5" />
            <path d="M58 150h54M58 160h40" stroke="#222226" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="108" cy="172" r="7" fill="#C2410C" />
          </svg>
        </div>
        <div className="text-[30px] font-bold tracking-[-0.5px]">{s.congrats}</div>
        <div className="text-[22px] font-bold text-accent">{s.freeGirl}</div>
        <div className="text-[15px] text-muted leading-normal max-w-[320px]">{s.certText}</div>
      </div>
      <div className="relative flex flex-col gap-2.5 bg-bg pt-1.5">
        <div className="text-[18px] font-bold">{s.digTitle}</div>
        {TOPICS.map(([k, lab]) => (
          <button key={k} type="button" onClick={() => onTopic(k)} className="min-h-[58px] rounded-[18px] border border-line bg-white text-[16px] font-semibold flex items-center justify-between px-[18px] text-left">
            {s[lab]}<ChevronRight size={18} strokeWidth={2} aria-hidden />
          </button>
        ))}
        <button type="button" onClick={onPlayAgain} className="min-h-12 bg-transparent border-0 text-[15px] font-semibold underline">{s.playAgain}</button>
      </div>
    </div>
  );
}
