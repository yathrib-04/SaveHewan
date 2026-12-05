// Copies the reviewed keyword file to the Edge Functions folder (which cannot import from src/).
// Usage: npm run sync:keywords
import fs from 'node:fs';

const from = 'src/lib/safety/keywords.ts';
const to = 'supabase/functions/_shared/keywords.ts';
fs.copyFileSync(from, to);
console.info(`copied ${from} -> ${to}`);
