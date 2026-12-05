import type { CSSProperties } from 'react';
import { Star } from 'lucide-react';

// Celebration colours: accent, gold and ink only.
const COLORS = ['#C84B11', '#D49A3A', '#1C1917'];
const LAND = 1.25; // seconds: when the last star lands and the burst fires

// Deterministic confetti burst: spread around a circle (golden angle), varied distance and size.
const BITS = Array.from({ length: 28 }, (_, i) => {
  const a = i * 2.399963; // golden angle in radians
  const dist = 90 + ((i * 37) % 80);
  return {
    dx: `${Math.round(Math.cos(a) * dist * 1.4)}px`,
    dy: `${Math.round(Math.sin(a) * dist - 30)}px`,
    r: `${(i % 2 ? 1 : -1) * (180 + ((i * 53) % 360))}deg`,
    w: i % 3 === 0 ? 6 : 9,
    h: i % 3 === 0 ? 6 : 4,
    round: i % 3 === 0,
    c: COLORS[i % COLORS.length],
    delay: LAND + (i % 4) * 0.03,
  };
});

// Side stars sit lower and tilted, the middle one is bigger and raised: a little podium.
const STARS = [
  { size: 46, lift: 16, tilt: -14, delay: 0.15 },
  { size: 64, lift: 0, tilt: 0, delay: 0.5 },
  { size: 46, lift: 16, tilt: 14, delay: 0.85 },
];

/** End of a level: stars drop in one by one with a bounce, then a confetti burst and the title. */
export function LevelComplete({ title, kicker }: { title: string; kicker: string }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-8 text-center">
      <div className="relative flex items-end justify-center gap-5 h-[150px] w-full" aria-hidden>
        {/* soft halo disc behind the stars (a flat fill, no glow) */}
        <div className="absolute left-1/2 top-1/2 w-[190px] h-[190px] -ml-[95px] -mt-[95px] rounded-full bg-accent-tint"
          style={{ animation: `halo .6s ease-out ${LAND - 0.1}s both` }} />
        {/* expanding ring when the last star lands */}
        <div className="absolute left-1/2 top-1/2 w-[120px] h-[120px] -ml-[60px] -mt-[60px] rounded-full border-4 border-accent motion-reduce:hidden"
          style={{ animation: `ring .8s ease-out ${LAND}s both` }} />

        {STARS.map((st, i) => (
          <span key={i} className="relative" style={{ transform: `translateY(-${st.lift}px) rotate(${st.tilt}deg)` }}>
            <span className="block" style={{ animation: `star-drop .7s cubic-bezier(.3,1.5,.6,1) ${st.delay}s both` }}>
              <Star size={st.size} fill="#C84B11" stroke="#9A3412" strokeWidth={1.2} className="drop-shadow-[0_4px_4px_rgba(28,25,23,.12)]" />
            </span>
          </span>
        ))}

        {BITS.map((b, i) => (
          <span key={i} className="absolute left-1/2 top-1/2 motion-reduce:hidden"
            style={{
              width: b.w, height: b.h, marginLeft: -b.w / 2, background: b.c, borderRadius: b.round ? 99 : 2,
              animation: `burst 1.4s cubic-bezier(.15,.7,.4,1) ${b.delay}s both`,
              '--dx': b.dx, '--dy': b.dy, '--r': b.r,
            } as CSSProperties} />
        ))}
      </div>

      <h1 className="m-0 text-[30px] sm:text-[32px] font-bold leading-tight tracking-[-0.01em]" style={{ animation: `up .4s ease-out ${LAND + 0.15}s both` }}>{title}</h1>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-surface border-[1.5px] border-line px-3.5 py-1.5 text-[15px] text-ink-soft"
        style={{ animation: `up .4s ease-out ${LAND + 0.3}s both` }}>
        <Star size={14} fill="#C84B11" stroke="none" aria-hidden /> 3 / 3 · {kicker}
      </div>
    </div>
  );
}
