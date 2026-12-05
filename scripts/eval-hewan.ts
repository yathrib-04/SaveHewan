// Crisis-detection eval for Hewan's rules (the step that runs BEFORE any AI, on the phone and the server).
// Reports violence and self-harm separately.
// Usage: node scripts/eval-hewan.ts [file.csv]
// CSV columns: text,lang,label[,source]. label is one of: violence (or the old name "danger"),
// selfharm, violence+selfharm, safe. Sentences must be synthetic or consented, never real names.
import fs from 'node:fs';
import { detectCrisis } from '../src/lib/safety/keywords.ts';

function parseCsv(src: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim())) rows.push(row);
      row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); if (row.some((c) => c.trim())) rows.push(row); }
  return rows;
}

const file = process.argv[2] ?? 'scripts/eval/hewan-tests.csv';
const [header, ...rows] = parseCsv(fs.readFileSync(file, 'utf8'));
const col = (n: string) => header.indexOf(n);
const [iText, iLang, iLabel] = [col('text'), col('lang'), col('label')];
if (iText < 0 || iLang < 0 || iLabel < 0) throw new Error('CSV needs columns text,lang,label');

type Stat = { tp: number; fn: number; fp: number; tn: number };
type Check = 'violence' | 'selfHarm';
const CHECKS: Check[] = ['violence', 'selfHarm'];
const stats: Record<Check, Map<string, Stat>> = { violence: new Map(), selfHarm: new Map() };
const misses: Record<Check, string[]> = { violence: [], selfHarm: [] };
const falseAlarms: Record<Check, string[]> = { violence: [], selfHarm: [] };

for (const r of rows) {
  const text = r[iText], lang = r[iLang].trim(), label = r[iLabel].trim();
  const want: Record<Check, boolean> = {
    violence: label === 'danger' || label.split('+').includes('violence'),
    selfHarm: label.split('+').includes('selfharm'),
  };
  const got = detectCrisis(text);
  for (const c of CHECKS) {
    for (const k of [lang, 'ALL']) {
      const s = stats[c].get(k) ?? { tp: 0, fn: 0, fp: 0, tn: 0 };
      if (want[c] && got[c]) s.tp++; else if (want[c]) s.fn++; else if (got[c]) s.fp++; else s.tn++;
      stats[c].set(k, s);
    }
    if (want[c] && !got[c]) misses[c].push(`[${lang}] ${text}`);
    if (!want[c] && got[c]) falseAlarms[c].push(`[${lang}] ${text}`);
  }
}

const pct = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(1) + '%' : 'n/a');
console.info(`\nHewan crisis check: ${rows.length} sentences from ${file}`);
for (const c of CHECKS) {
  const name = c === 'violence' ? 'VIOLENCE (danger card)' : 'SELF-HARM (support card, no AI)';
  console.info(`\n${name}\nlang  should-hit  recall   others  false-alarm`);
  const order = [...stats[c].keys()].filter((k) => k !== 'ALL').sort().concat('ALL');
  for (const k of order) {
    const s = stats[c].get(k)!;
    console.info(`${k.padEnd(5)} ${String(s.tp + s.fn).padStart(10)}  ${pct(s.tp, s.tp + s.fn).padStart(6)}  ${String(s.fp + s.tn).padStart(7)}  ${pct(s.fp, s.fp + s.tn).padStart(11)}`);
  }
  if (misses[c].length) console.info(`  Missed (add phrases to src/lib/safety/keywords.ts after review, then npm run sync:keywords):\n    ` + misses[c].join('\n    '));
  if (falseAlarms[c].length) console.info('  False alarms (a card shown when not needed; safer than a miss):\n    ' + falseAlarms[c].join('\n    '));
}
