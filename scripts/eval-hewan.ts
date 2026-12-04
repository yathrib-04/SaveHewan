// Danger-detection eval for Hewan's rules (the step that runs BEFORE any AI).
// Usage: node scripts/eval-hewan.ts [file.csv]   CSV columns: text,lang,label(danger|safe)[,source]
// Add sentences from the Amharic dataset to scripts/eval/ (synthetic or consented only, no real names).
import fs from 'node:fs';
import { detectDanger } from '../supabase/functions/_shared/dangerRules.ts';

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
const stats = new Map<string, Stat>();
const misses: string[] = [];
const falseAlarms: string[] = [];
for (const r of rows) {
  const text = r[iText], lang = r[iLang].trim(), danger = r[iLabel].trim() === 'danger';
  const hit = detectDanger(text);
  for (const k of [lang, 'ALL']) {
    const s = stats.get(k) ?? { tp: 0, fn: 0, fp: 0, tn: 0 };
    if (danger && hit) s.tp++; else if (danger) s.fn++; else if (hit) s.fp++; else s.tn++;
    stats.set(k, s);
  }
  if (danger && !hit) misses.push(`[${lang}] ${text}`);
  if (!danger && hit) falseAlarms.push(`[${lang}] ${text}`);
}

const pct = (a: number, b: number) => (b ? ((100 * a) / b).toFixed(1) + '%' : 'n/a');
console.info(`\nHewan danger check: ${rows.length} sentences from ${file}\n`);
console.info('lang  danger  recall   safe  false-alarm');
const order = [...stats.keys()].filter((k) => k !== 'ALL').sort().concat('ALL');
for (const k of order) {
  const s = stats.get(k)!;
  console.info(`${k.padEnd(5)} ${String(s.tp + s.fn).padStart(6)}  ${pct(s.tp, s.tp + s.fn).padStart(6)}  ${String(s.fp + s.tn).padStart(5)}  ${pct(s.fp, s.fp + s.tn).padStart(11)}`);
}
if (misses.length) console.info('\nMissed danger (add phrases to dangerRules.ts after review):\n  ' + misses.join('\n  '));
if (falseAlarms.length) console.info('\nFalse alarms (a false alarm shows the safety card; safer than a miss):\n  ' + falseAlarms.join('\n  '));
