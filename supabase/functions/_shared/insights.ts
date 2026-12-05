// Anonymous insights for authorities: counts only, by month x sub-city x abuse type.
// Shared by the `insights` Edge Function (real data) and the local demo (synthetic data).
//
// Privacy rule: any count below MIN_COUNT (10, including 0) is shown as "fewer than 10".
// Totals are shown too, so a single hidden cell could be worked out by subtraction
// (total minus the visible cells). Secondary suppression stops that: whenever a visible
// total has exactly one hidden part, the smallest visible part is hidden as well, repeated
// until nothing changes. This is a simple, documented rule, not a formal disclosure audit.
import { ABUSE_TYPES, NOT_GIVEN, SUBCITIES, type AbuseType } from './taxonomy.ts';

export const MIN_COUNT = 10;
export const ALL = '*';

/** One stored counter. month = "YYYY-MM". */
export interface CountRow { month: string; subcity: string; abuse_type: string; n: number; synthetic?: boolean }
/** null = "fewer than 10" */
export type Cell = number | null;
export interface Insights {
  months: string[];
  subcities: string[];
  types: AbuseType[];
  /** true if any row is synthetic demo data: the page then says SYNTHETIC. */
  synthetic: boolean;
  /** key(month|ALL, subcity|ALL, type|ALL) -> count, or null when hidden. Raw counts under 10 are never in here. */
  cells: Record<string, Cell>;
}

export const key = (month: string, subcity: string, type: string) => `${month}|${subcity}|${type}`;
export const cellOf = (ins: Insights, month: string, subcity: string, type: string): Cell => ins.cells[key(month, subcity, type)] ?? null;

/** The last `n` months up to and including `now`, as "YYYY-MM", oldest first. */
export function lastMonths(n: number, now = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

export function buildInsights(rows: CountRow[], months: string[]): Insights {
  const subcities = [...SUBCITIES, NOT_GIVEN] as string[];
  const types = [...ABUSE_TYPES];
  const dims = [[...months, ALL], [...subcities, ALL], [...types, ALL]];
  const raw = new Map<string, number>();
  let synthetic = false;

  for (const r of rows) {
    if (!months.includes(r.month) || !subcities.includes(r.subcity) || !(types as string[]).includes(r.abuse_type)) continue;
    const n = Math.max(0, Math.floor(Number(r.n) || 0));
    if (r.synthetic) synthetic = true;
    for (const m of [r.month, ALL]) for (const s of [r.subcity, ALL]) for (const t of [r.abuse_type, ALL]) {
      const k = key(m, s, t);
      raw.set(k, (raw.get(k) ?? 0) + n);
    }
  }

  // Every displayable number, and every "total = sum of parts" relation between them.
  const keys: string[] = [];
  for (const m of dims[0]) for (const s of dims[1]) for (const t of dims[2]) keys.push(key(m, s, t));
  const groups: { total: string; parts: string[] }[] = [];
  for (const k of keys) {
    const p = k.split('|');
    p.forEach((v, d) => {
      if (v !== ALL) return;
      groups.push({ total: k, parts: dims[d].filter((x) => x !== ALL).map((x) => { const q = [...p]; q[d] = x; return q.join('|'); }) });
    });
  }

  const val = (k: string) => raw.get(k) ?? 0;
  const hidden = new Set(keys.filter((k) => val(k) < MIN_COUNT)); // primary suppression
  for (let changed = true, guard = 0; changed && guard < 1000; guard++) { // secondary suppression
    changed = false;
    for (const g of groups) {
      if (hidden.has(g.total)) continue;
      if (g.parts.filter((k) => hidden.has(k)).length !== 1) continue;
      const next = g.parts.filter((k) => !hidden.has(k)).sort((a, b) => val(a) - val(b))[0];
      if (next) { hidden.add(next); changed = true; }
    }
  }

  const cells: Record<string, Cell> = {};
  for (const k of keys) cells[k] = hidden.has(k) ? null : val(k);
  return { months, subcities, types, synthetic, cells };
}

/** Deterministic SYNTHETIC counts for the demo (no real data). Some are small on purpose, to show the rule. */
export function syntheticRows(months: string[]): CountRow[] {
  let seed = 20261205;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const typeW: Record<AbuseType, number> = { physical: 1, sexual: 0.55, emotional: 1.2, economic: 0.7, harmful: 0.25, online: 0.5, trafficking: 0.12, other: 0.2 };
  const rows: CountRow[] = [];
  months.forEach((month, mi) => {
    [...SUBCITIES, NOT_GIVEN].forEach((subcity, si) => {
      const size = subcity === NOT_GIVEN ? 0.4 : 0.6 + ((si * 7) % 5) * 0.25;
      for (const t of ABUSE_TYPES) {
        const n = Math.round(typeW[t] * size * (14 + mi * 1.5) * (0.6 + rnd() * 0.8));
        if (n > 0) rows.push({ month, subcity, abuse_type: t, n, synthetic: true });
      }
    });
  });
  return rows;
}
