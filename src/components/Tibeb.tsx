import { useId, type ReactNode } from 'react';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

// Original woven-band pattern, inspired by the tilet/tibeb borders on a Habesha Kemis:
// a row of accent diamonds with gold hearts, alternating with charcoal stepped crosses,
// between two cross-stitch edges. One 24x12 tile, repeated seamlessly at any width.
// Colours: accent, gold and charcoal only, on cream. Never used on the weather disguise.
const C = { cream: '#FAF7F2', accent: '#C84B11', gold: '#D49A3A', charcoal: '#1F1A17' };

function Tile() {
  return (
    <>
      <rect width="24" height="12" fill={C.cream} />
      {/* cross-stitch edges: alternating charcoal and gold stitches */}
      {[0, 4, 8, 12, 16, 20].map((x) => (
        <g key={x}>
          <rect x={x} y="0" width="2" height="1.2" fill={C.charcoal} />
          <rect x={x + 2} y="0" width="2" height="1.2" fill={C.gold} />
          <rect x={x} y="10.8" width="2" height="1.2" fill={C.charcoal} />
          <rect x={x + 2} y="10.8" width="2" height="1.2" fill={C.gold} />
        </g>
      ))}
      {/* diamond with a gold heart */}
      <path d="M6 2.2 L9.8 6 L6 9.8 L2.2 6 Z" fill={C.accent} />
      <path d="M6 4.4 L7.6 6 L6 7.6 L4.4 6 Z" fill={C.gold} />
      {/* stepped cross */}
      <path d="M17 3 h2 v2 h2 v2 h-2 v2 h-2 v-2 h-2 v-2 h2 Z" fill={C.charcoal} />
      <rect x="17.6" y="5.4" width="0.8" height="1.2" fill={C.gold} />
      <rect x="18.6" y="5.4" width="0.8" height="1.2" fill={C.gold} />
    </>
  );
}

function usePatternId() {
  return 'tibeb' + useId().replace(/[^a-zA-Z0-9]/g, '');
}

/** A seamless band. `vertical` turns it 90° (for frame sides). */
function Band({ height, density, vertical, className }: { height: number; density: number; vertical?: boolean; className?: string }) {
  const id = usePatternId();
  const scale = height / 12;
  const w = (24 * scale) / density;
  return (
    <svg aria-hidden focusable="false" className={cx('block', className)} width={vertical ? height : '100%'} height={vertical ? '100%' : height}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={vertical ? height : w} height={vertical ? w : height}
          patternTransform={vertical ? `rotate(90) translate(0 ${-height})` : undefined}>
          <g transform={`scale(${scale / density} ${scale})`}><Tile /></g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

type Props = {
  variant?: 'band' | 'corner' | 'frame';
  /** Band thickness in px (band and frame); the corner's size in px. */
  height?: number;
  /** More repeats per length when > 1. */
  density?: number;
  className?: string;
  children?: ReactNode;
};

/**
 * Ethiopian woven border. Use sparingly so it stays special:
 * band = app header; corner = the 3 main home cards; frame = the certificate; band = Hewan's safety notice.
 */
export function TibebBorder({ variant = 'band', height, density = 1, className, children }: Props) {
  if (variant === 'band') return <Band height={height ?? 8} density={density} className={className} />;
  if (variant === 'corner') return <Corner size={height ?? 44} density={density} className={className} />;
  const t = height ?? 12;
  return (
    <div className={cx('relative bg-surface', className)} style={{ padding: t }}>
      <Band height={t} density={density} className="absolute top-0 left-0" />
      <Band height={t} density={density} className="absolute bottom-0 left-0 rotate-180" />
      <div className="absolute left-0 top-0 h-full" style={{ paddingBlock: t }}><Band height={t} density={density} vertical /></div>
      <div className="absolute right-0 top-0 h-full rotate-180" style={{ paddingBlock: t }}><Band height={t} density={density} vertical /></div>
      {children}
    </div>
  );
}

/** A folded woven corner for the top-right of a card (the card clips it with overflow-hidden). */
function Corner({ size, density, className }: { size: number; density: number; className?: string }) {
  const id = usePatternId();
  const band = 9 / density;
  return (
    <svg aria-hidden focusable="false" width={size} height={size} viewBox="0 0 44 44" className={cx('block pointer-events-none', className)}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={band * 2} height={band} patternTransform="rotate(45)">
          <g transform={`scale(${band / 12})`}><Tile /></g>
        </pattern>
      </defs>
      <path d="M14 0 H44 V30 Z" fill={`url(#${id})`} />
      <path d="M14 0 L44 30" stroke={C.charcoal} strokeWidth="1.2" />
    </svg>
  );
}
