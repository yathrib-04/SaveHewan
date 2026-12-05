import { useId } from 'react';
import { TibebBorder } from '../../components/Tibeb.tsx';
import type { TopicKey } from '../../lib/content.ts';
import { useLang } from '../../lib/i18n/index.ts';
import { TopicList } from './CardDeck.tsx';

// Confetti in accent, gold and ink. Each piece falls once: everything is gone after about 4 seconds.
// prefers-reduced-motion turns all animation off (index.css), so the pieces stay hidden above the top edge.
const COLORS = ['#C84B11', '#D49A3A', '#1C1917'];
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: ((i * 37) % 100) + '%', w: 6 + (i % 3) * 3, h: 10 + (i % 4) * 3, c: COLORS[i % COLORS.length],
  dur: (2.6 + (i % 5) * 0.25).toFixed(2) + 's', delay: ((i % 7) * 0.1).toFixed(2) + 's',
}));

/** After level 5: the certificate in a woven frame, with a proud young woman holding it. */
export function Celebration({ onTopic, onPlayAgain }: { onTopic: (k: TopicKey) => void; onPlayAgain: () => void }) {
  const { s } = useLang();
  return (
    <div className="col flex-1 relative py-6 flex flex-col gap-5 overflow-hidden">
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {CONFETTI.map((c, i) => (
          <span key={i} className="absolute -top-[30px] rounded-sm" style={{ left: c.left, width: c.w, height: c.h, background: c.c, animation: `fall ${c.dur} ease-in ${c.delay} 1 both` }} />
        ))}
      </div>
      <TibebBorder variant="frame" height={14} className="animate-pop rounded-sm shadow-card">
        <div className="flex flex-col items-center gap-2 text-center px-3 pt-4 pb-6">
          <CertificateWoman />
          <h1 className="m-0 text-[30px] sm:text-[32px] font-bold leading-tight tracking-[-0.01em]">{s.congrats}</h1>
          <div className="text-[24px] font-bold text-accent leading-snug">{s.freeGirl}</div>
          <div className="text-[16px] text-ink-soft leading-normal max-w-[340px]">{s.certText}</div>
        </div>
      </TibebBorder>
      <div className="relative flex flex-col gap-2.5">
        <TopicList title={s.digTitle} onTopic={onTopic} />
        <button type="button" onClick={onPlayAgain} className="min-h-12 bg-transparent border-0 rounded-xl text-[16px] font-semibold underline underline-offset-4">{s.playAgain}</button>
      </div>
    </div>
  );
}

/**
 * Original illustration: a proud young Ethiopian woman in a white Habesha Kemis with an orange, gold
 * and crimson tibeb (centre panel, neckline, hem and cuffs), braided hair, holding up her certificate,
 * in front of a soft cream halo. Flat colours, no glow.
 */
function CertificateWoman() {
  const clip = 'kemis' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = '#8A5A3C';
  const skinShade = '#74482E';
  const hair = '#1F1714';
  const braid = '#3A2A22';
  const orange = '#C84B11';
  const gold = '#D49A3A';
  const crimson = '#9F1D2B';
  const seam = '#D9CFC3';
  const kemis = 'M58 262 C58 204 64 156 84 138 Q110 128 136 138 C156 156 162 204 162 262 Z';
  return (
    <svg width="200" height="236" viewBox="0 0 220 260" role="img" aria-label="A smiling young woman in a white Habesha Kemis holding her certificate">
      <defs><clipPath id={clip}><path d={kemis} /></clipPath></defs>
      {/* soft cream halo */}
      <circle cx="110" cy="116" r="102" fill="#F5EBDD" />

      {/* hair: volume and a bun at the back */}
      <circle cx="110" cy="40" r="15" fill={hair} />
      <ellipse cx="110" cy="80" rx="37" ry="39" fill={hair} />
      {/* braids falling behind the shoulders */}
      <path d="M78 96 C72 118 74 136 80 148" stroke={hair} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M142 96 C148 118 146 136 140 148" stroke={hair} strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* neck */}
      <path d="M100 110 h20 v22 q-10 6 -20 0 Z" fill={skinShade} />

      {/* white Habesha Kemis */}
      <path d={kemis} fill="#FFFFFF" stroke={seam} strokeWidth="1.5" />
      <g clipPath={`url(#${clip})`}>
        {/* centre tibeb panel: orange with crimson edges and gold diamonds */}
        <rect x="102" y="138" width="16" height="124" fill={orange} />
        <rect x="100" y="138" width="2.5" height="124" fill={crimson} />
        <rect x="117.5" y="138" width="2.5" height="124" fill={crimson} />
        {[150, 166, 182, 198, 214, 230, 246].map((y) => <path key={y} d={`M110 ${y - 5} l5 5 -5 5 -5 -5 Z`} fill={gold} />)}
        {/* hem band */}
        <rect x="50" y="246" width="120" height="4" fill={crimson} />
        <rect x="50" y="250" width="120" height="6" fill={orange} />
        {Array.from({ length: 15 }, (_, i) => <rect key={i} x={52 + i * 8} y="251.5" width="3" height="3" fill={gold} />)}
        <rect x="50" y="256" width="120" height="3" fill={crimson} />
      </g>
      {/* neckline tibeb */}
      <path d="M88 136 Q110 152 132 136" stroke={crimson} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M92 138.5 Q110 151 128 138.5" stroke={gold} strokeWidth="1.6" strokeDasharray="2 3" fill="none" />

      {/* sleeves, raised to hold the certificate */}
      <path d="M84 142 C66 160 64 186 76 202" stroke={seam} strokeWidth="21" strokeLinecap="round" fill="none" />
      <path d="M84 142 C66 160 64 186 76 202" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" fill="none" />
      <path d="M136 142 C154 160 156 186 144 202" stroke={seam} strokeWidth="21" strokeLinecap="round" fill="none" />
      <path d="M136 142 C154 160 156 186 144 202" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" fill="none" />
      {/* cuffs */}
      <path d="M68 192 l16 6" stroke={crimson} strokeWidth="4" strokeLinecap="round" />
      <path d="M69 197 l14 5" stroke={gold} strokeWidth="2" strokeLinecap="round" />
      <path d="M152 192 l-16 6" stroke={crimson} strokeWidth="4" strokeLinecap="round" />
      <path d="M151 197 l-14 5" stroke={gold} strokeWidth="2" strokeLinecap="round" />

      {/* the certificate */}
      <g transform="rotate(-4 110 208)">
        <rect x="70" y="180" width="80" height="56" rx="3" fill="#FFFFFF" stroke="#1C1917" strokeWidth="2" />
        <rect x="74" y="184" width="72" height="4" fill={orange} />
        <path d="M82 198 h56 M82 208 h44 M82 218 h30" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="136" cy="222" r="7" fill={orange} stroke={gold} strokeWidth="2" />
      </g>
      {/* hands */}
      <ellipse cx="75" cy="206" rx="7" ry="8" fill={skin} />
      <ellipse cx="145" cy="203" rx="7" ry="8" fill={skin} />

      {/* face */}
      <ellipse cx="110" cy="86" rx="25" ry="30" fill={skin} />
      {/* braided hairline (shuruba): rows drawn back from the forehead */}
      <path d="M85 82 C83 58 96 46 110 46 C124 46 137 58 135 82 C131 68 122 61 110 61 C98 61 89 68 85 82 Z" fill={hair} />
      <path d="M95 64 C97 55 103 50 110 49 M110 61 V47 M125 64 C123 55 117 50 110 49 M88 74 C89 62 96 54 104 50 M132 74 C131 62 124 54 116 50"
        stroke={braid} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {/* brows, eyes, nose, smile: calm and proud */}
      <path d="M95 78 q5 -3 10 0 M115 78 q5 -3 10 0" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M96 87 q4 3 8 0 M116 87 q4 3 8 0" stroke={hair} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M110 89 q-2.5 6 1 8" stroke={skinShade} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M100 101 Q110 109 120 101" stroke={hair} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
