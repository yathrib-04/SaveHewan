# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

SaveHewan: a safety PWA for women in Ethiopia facing violence. It is disguised as a weather site ("Weather"); her secret code typed into the city search opens the app. React 18 + TypeScript + Vite 8 + Tailwind v4 (`@theme` in `src/index.css`), Dexie, Web Crypto, Supabase (Postgres + RLS + Deno Edge Functions). README.md is the long-form source (architecture diagram, Do No Harm answers, deploy steps, known limits).

## Commands

```bash
npm run dev                      # http://localhost:5173 (local demo mode if VITE_SUPABASE_* are empty)
npm run typecheck                # tsc --noEmit
npm run lint                     # eslint .
npm test                         # vitest run (src/lib/shared.test.ts, src/lib/crypto.test.ts)
npx vitest run -t "insights"     # one describe/it by name
npm run build                    # tsc + vite build + service worker (dist/sw.js)
npm run eval:hewan               # crisis-check recall / false alarms on scripts/eval/hewan-tests.csv
npm run sync:keywords            # REQUIRED after editing src/lib/safety/keywords.ts
node scripts/gen-seed.ts         # REQUIRED after editing src/lib/sampleData.ts or _shared/insights.ts syntheticRows
```

- "Found another Vite dev process" means an old `vite` is still alive, often one suspended with Ctrl+Z (state `T` in `ps`). Stop dev servers with Ctrl+C.
- Browser end-to-end checks: build, then `npx vite preview --port 5191 --strictPort`, then drive it with `playwright-core` from a scratchpad (`executablePath: '/usr/bin/google-chrome'`, 375×667). Use `vite preview`, not a second `vite dev`: the dev server holds a per-project lock. For offline tests: wait for `navigator.serviceWorker.ready`, reload, then `context.setOffline(true)`.
- Screenshots for design review: with the preview running, `node scripts/screens.ts` writes 375 and 1440 px PNGs to `docs/screens/`.
- Type-check Edge Functions (Deno is not installed globally): `cd supabase/functions && npx -y deno@latest check --no-lock */index.ts`. `--no-lock` keeps `deno.lock` unchanged.

## Two backends, one interface

`src/lib/backend/index.ts` chooses `supabase.ts` or `local.ts` from `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`. Both implement the interfaces in `types.ts` (`SurvivorApi`, `CentreApi`, `InsightsApi`, `PublicApi`). Local demo mode keeps everything inside one browser: shares move between tabs through BroadcastChannel/localStorage, alerts are not sent, Hewan returns `{kind:'offline'}`, insights use synthetic data. Any new server feature needs both implementations.

## Code shared between browser and Edge Functions

Edge Functions cannot import from `src/`, so shared logic lives in `supabase/functions/_shared/` and the app imports it by relative path. These files must stay browser-safe (no `Deno`, no `npm:` imports):
- `hewanCore.ts`: Hewan pipeline (scrub, `cleanReply`, chips, intents, `HewanReply` type).
- `taxonomy.ts`: `ABUSE_TYPES` (the 8 forms; order = USSD category numbers, `'online'` means digital abuse) and `SUBCITIES`.
- `insights.ts`: the `/insights` privacy rule. Counts under 10 (0 included) become `null` ("fewer than 10"), plus secondary suppression so no hidden cell can be worked out from a total. Runs on the server, so raw small counts never reach a browser.
- `ussd.ts` / `ussdText.ts`: a stateless USSD state machine that replays the whole `*`-joined path on each request.
- `keywords.ts` is a **generated copy** of `src/lib/safety/keywords.ts`, the single reviewed crisis and topic keyword file. A unit test fails if the two differ.

## App structure (the parts that span files)

- **Gate** (`src/app/App.tsx`): first setup, then Weather, then the lazy `Unlocked` chunk after unlock. Every in-app screen lives at URL `/`: `AppShell` switches screens with React state (`ScreenName` in `nav.ts`, `go(screen, params)`), so browser history never reveals a screen. Only `/learn` (public game), `/centre`, `/ussd-demo`, `/insights` and `/how-it-protects` are routes. The last four are lazy and listed in `globIgnores` in `vite.config.ts`, so her phone never downloads or precaches them.
- **Lock**: auto-lock after 2 minutes idle or when the tab is hidden. Quick exit bumps an epoch key, which remounts everything, so no decrypted data, chat or form state survives.
- **Crypto and storage** (`src/lib/crypto.ts`, `src/lib/db.ts`):
  - PBKDF2-SHA256 (150k iterations) derives a stored verifier plus an AES-GCM key that is never stored.
  - Dexie DB `wx-cache` has stores `c1` (real profile), `c2` (decoy profile) and `c3` (duress copy of her trusted people, readable after a decoy unlock).
  - The decoy session only gets a handle to `c2`. Decoy unlock silently calls `sendAlert({trigger:'decoy'})` with the `c3` copy.
  - The `kv` store holds only non-sensitive data (language, Learn progress).
- **Session** (`src/app/session.tsx`): decrypts this profile's data once. The anonymous Supabase auth session is persisted only inside the encrypted vault, through a custom storage adapter. Optional fields such as `Story.place` and `Story.counted` must stay optional, so stories saved before they existed still open.
- **Hewan** (`src/features/hewan/Hewan.tsx` + `supabase/functions/hewan`):
  1. The crisis check runs on the phone before anything else. Self-harm is never sent to the AI.
  2. Personal details are scrubbed, then the server calls Gemini (`GEMINI_API_KEY` and `GEMINI_MODEL` are server secrets only).
  3. `cleanReply` runs on both sides. Every reply offers the "person" chip.
  4. Starter chips give vetted, pre-written answers with no AI.
  5. The chat lives only in component memory.
- **Listen** (`src/lib/audio.ts`, `ListenButton` in `components/ui.tsx`):
  - Order: recorded clip `/audio/{lang}/{id}.mp3`, then a browser voice only if one matches the language, then the `audioSoon` toast.
  - The clip list is built at build time by the `virtual:audio-clips` plugin, so rebuild after adding mp3s.
  - Clip ids: screen names, deck card ids, `quiz-<level>-<n>`.
- **Content**:
  - `src/lib/content.ts`: Learn levels, Instant SOS steps, centre names.
  - `src/lib/decks.ts`: Dig deeper card decks, including Your rights, which uses only the organisers' legal facts.
  - `src/lib/sampleData.ts`: the synthetic directory, which generates `supabase/seed.sql` and `public/data/services.json`. That JSON is the offline directory snapshot, precached by the service worker.
- **Offline** (`src/lib/offline.ts`): `useOnline()` and `smsHref()`. Offline, the silent alert offers a prepared `sms:` link (with the "stays in sent messages" warning). Share and the safety timer say "Needs internet". Nothing sensitive is queued. Workbox has no `runtimeCaching`: API responses are never cached.
- **Insights data flow**: `logEvent(event, lang, {subcity, abuse_type})` → a trigger on `events` (migration 3) adds to the monthly `insight_counts` counter and blanks both fields on the event row. Sources: her opt-in story count (`count-story` function) and USSD story reports. Access requires a row in `insight_partners`.
- **Demo flag**: `DEMO` (`src/lib/demo.ts`) is true only with `?demo=1` in the URL. It shows judge hints, the counsellor link and "mark all levels done". Never show demo hints without it.

## Design system

- Build screens from `src/components/ui.tsx`: ActionCard, IconTile, Chip, QuizOption, BottomBar, ScreenHead/Title (the screen's h1), Notice, Sheet and the ListenButton pill. Use `ico()` for icons (size 22, stroke 1.75) and `field` for inputs. Don't hand-roll card or button styles.
- Use the tokens in `src/index.css`. Small accent text uses `text-accent-ink`, because accent on cream is below 4.5:1. Gold and charcoal are for Tibeb and the certificate only.
- `TibebBorder` (`src/components/Tibeb.tsx`) goes only in the header band, the 3 home card corners, the certificate frame and the Hewan notice. Never use it on the weather disguise.

## i18n rules

- Copy is triples in the order **`[en, am, om]`** (`LI = { en: 0, am: 1, om: 2 }`). Exception: `ussdText.ts` arrays are `[am, om, en]`.
- `en.ts`/`am.ts`/`om.ts` are ported prototype copy: don't edit them. Add new keys to `src/lib/i18n/extra.ts`; an `EXTRA` key with the same name overrides the base dictionary.
- Every new string (including in `decks.ts`, `content.ts`, `ussdText.ts`, `sampleData.ts`) gets a `// REVIEW: native speaker` comment and an entry in `docs/NEW_COPY_REVIEW.md`. Legal or medical copy also needs the legal or medical lead.
- Pages for judges, centres and partners (`/how-it-protects`, `/ussd-demo`, the demo notes) may be English only. `/insights` is trilingual.

## Content and safety rules (from the build prompts; non-negotiable)

- The only real phone numbers are **991** (police) and **7711** (helpline). Every other organisation, number or hour is synthetic and marked `(sample)` or `[verify]` / `[verify contact]`. Don't invent facts, organisations or legal claims.
- Secrets stay server-side; never in a `VITE_` variable or browser code.
- Never store or log her name, phone number, location, chat text or story in plain form on the server. Events hold an event name and language only. Alerts send the sub-city only, unless she turns on exact location.
- "Do not break what works": re-test the weather disguise, decoy code, vault, share-with-consent, Hewan and the Learn game after changes.

## Working here

- Don't commit or push unless the user asks.
- Schema changes go in a new numbered file under `supabase/migrations/`; never edit applied migrations.
- New Edge Functions must be added to the `supabase functions deploy` line in the README.
