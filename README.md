# SaveHewan

A safety app for women in Ethiopia facing violence. On the phone it looks and behaves like a weather
site called **Weather**. Her secret code, typed into the city search, opens SaveHewan.

Languages: Amharic (default), Afaan Oromoo and English. It is an installable PWA, and basic phones get a USSD menu.

- Judges' page with the Do No Harm answers and a "what is stored where" diagram: **`/how-it-protects`**
- USSD simulator: **`/ussd-demo`**
- Counsellor (centre) screen: **`/centre`**
- Learning game and Dig deeper card decks (incl. Your rights): inside the unlocked app only. `/learn` redirects to the weather disguise.
- Anonymous insights for partner organisations (counts only, "fewer than 10" rule): **`/insights`**. Local demo login: `partner.demo@example.org` / `demo-partner` (synthetic data).

> The only real numbers in this repo are **991** (police) and **7711** (helpline).
> Every organisation, address, hour and other phone number is synthetic, marked **(sample)** or **[verify]**.
> See [Sample data](#sample-data).

---

## 1. Run it locally (no backend needed)

```bash
npm install
cp .env.example .env.local      # leave the Supabase values empty
npm run dev                     # http://localhost:5173
```

With the Supabase values empty, the app runs in **local demo mode**. Everything works inside one
browser and nothing leaves the device.

- Share codes go between tabs of the **same browser**: open `/centre` in a second tab.
- The safety timer runs on the client, at demo speed if `VITE_DEMO_SPEED=1`.
- Hewan has no AI in this mode. The crisis check and the vetted chip answers work. Free text gets "Hewan's AI is offline right now" and the chips.
- The USSD simulator runs the same state machine in the browser.

### First run

1. Choose a secret code (4 to 8 digits) and, if you want, a decoy code.
2. The weather page appears. Type the code into the city search to open SaveHewan.
3. Any other text gives a normal "No city found".

Use only synthetic test data, for example **Test User 01** with phone **0900000000**.

### Checks

```bash
npm run typecheck
npm run lint
npm test                 # unit tests: crypto, danger rules, USSD, alert text
npm run eval:hewan       # crisis-detection recall / false alarms, violence and self-harm separately
npm run sync:keywords    # after editing src/lib/safety/keywords.ts: copy it to the Edge Functions
npm run build            # tsc + vite build + PWA service worker
```

## 2. Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | frontend | Project URL. Empty means local demo mode. |
| `VITE_SUPABASE_ANON_KEY` | frontend | Public anon key. RLS protects every table. |
| `VITE_DEMO_SPEED` | frontend | `1` makes the safety timer run at 1 minute = 1 second, on the client. |
| `GEMINI_API_KEY` | Edge Function secret | Hewan's free-text replies. **Never** in a `VITE_` variable or the frontend. |
| `GEMINI_MODEL` | Edge Function secret | Required, no default. We use `gemini-3.8-flash`, the newest stable Flash on Google's model list on 5 Dec 2026. Check https://ai.google.dev/gemini-api/docs/models before changing it. |

**Demo mode for judges:** open the app with `?demo=1` (for example `https://<site>/?demo=1`). This shows the dashed demo hints, the counsellor-screen link, the "Demo: mark all 5 levels done" button, and a note that confirms the decoy's silent alert. Without `?demo=1`, none of this appears. (`VITE_DEMO_HINTS` is no longer used.)
| `SMS_PROVIDER` | Edge Function secret | `mock` (default) logs a masked number and sends nothing. |
| `USSD_SHARED_SECRET` | Edge Function secret | The aggregator sends it in `x-ussd-secret`. Only such calls can trigger an SMS. |
| `CHECKIN_SECRET` | Edge Function secret | 32+ random characters. Encrypts trusted-people numbers held by the server timer. |

`.env`, `.env.local` and all `.env.*` files except `.env.example` are git-ignored.

## 3. Connect Supabase (two devices, server timer, AI)

```bash
supabase link --project-ref <ref>
# 1. Vault secrets used by pg_cron. Run these in the SQL editor BEFORE `db push`:
#    select vault.create_secret('https://<ref>.supabase.co', 'project_url');
#    select vault.create_secret('<cron-secret>', 'cron_secret');   -- same value as CRON_SECRET below
#    (No service_role key needed: works on new projects that only have publishable/secret keys.)
supabase db push                         # schema + RLS + RPCs + pg_cron jobs
psql "$DATABASE_URL" -f supabase/seed.sql   # synthetic services, centres, reviewed answers, SYNTHETIC insight counts
supabase secrets set GEMINI_API_KEY=... GEMINI_MODEL=gemini-3.8-flash SMS_PROVIDER=mock CHECKIN_SECRET=... USSD_SHARED_SECRET=... CRON_SECRET=<cron-secret>
supabase functions deploy hewan send-alert checkin count-story insights
supabase functions deploy ussd checkin-tick --no-verify-jwt   # both check their own secret
```

- In the dashboard, under **Auth → Providers**, turn on **Anonymous sign-ins**. Her phone is an anonymous user.
- Put the URL and the publishable key (`sb_publishable_…`, or the legacy anon key) in `.env.local` as `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (or in Vercel project env) and rebuild.

**Link a demo centre account.** Create a user under Auth → Users, with email and password, using a synthetic address. Then run:

```sql
insert into public.centre_members (user_id, centre_id)
values ('<that user id>', '00000000-0000-4000-8000-000000000201');  -- Lideta One-Stop Centre (sample)
```

**Link a demo partner account for `/insights`.** Create another Auth user, then:

```sql
insert into public.insight_partners (user_id, org) values ('<that user id>', 'Demo partner (sample)');
```

Sign in on `/centre`. The browser creates a non-exportable RSA-OAEP key pair, keeps the private key
in its own IndexedDB, and publishes the public key to `centres.public_key_jwk`.

`supabase/seed.sql` and `public/data/services.json` (the offline directory snapshot) are generated from `src/lib/sampleData.ts` by `node scripts/gen-seed.ts`. Do not edit them by hand.

**Deploy the frontend.** Vercel builds with `npm run build` and serves `dist/`. `vercel.json` sets the CSP,
`Referrer-Policy: no-referrer`, `X-Frame-Options` and other headers, plus SPA rewrites.

## 4. Architecture

```
 HER PHONE  ("Weather" PWA)                         SUPABASE                         CENTRE BROWSER (/centre)
 ┌───────────────────────────────┐                 ┌──────────────────────────┐     ┌───────────────────────────┐
 │ Weather disguise              │                 │ Postgres + RLS           │     │ Email sign-in             │
 │  code → PBKDF2-SHA256 150k    │                 │  shares (ciphertext,     │     │ RSA-OAEP 2048 key pair    │
 │  → verifier (stored)          │                 │   wrapped key, status)   │     │  private: non-extractable,│
 │  → AES-256-GCM key (memory)   │  ciphertext ──▶ │  access_log (action,time)│ ◀── │  IndexedDB only           │
 │ Dexie "wx-cache": encrypted   │                 │  events (name, lang)     │     │ request_share(code_hash)  │
 │  stores c1 / c2(decoy) / c3   │ ◀── Realtime ── │  checkins (enc. numbers) │ ──▶ │ unwrap → decrypt in memory│
 │ Share: one-time AES key,      │   "requested"   │  knowledge (reviewed)    │     │ log_open() on each view   │
 │  wrapped with centre pub key  │                 │ RPCs: request/grant/deny/│     └───────────────────────────┘
 │  only after her "Yes"         │  wrapped key ─▶ │  revoke/log_open         │
 │ Hewan: crisis check → scrub → │                 │ Edge Functions:          │     BASIC PHONE
 │  (server) Gemini → check      │ ── scrubbed ──▶ │  hewan (crisis check,    │     ┌───────────────────────────┐
 │ Auth session: inside vault    │     text        │   then Gemini, no logs)  │ ◀── │ *code# via aggregator     │
 └───────────────────────────────┘                 │  send-alert, checkin,    │     │ (USSD_SHARED_SECRET)      │
                                                   │  checkin-tick (pg_cron), │     └───────────────────────────┘
                                                   │  ussd (stateless replay) │
                                                   │ pg_cron: tick 1 min,     │
                                                   │  cleanup 10 min          │
                                                   └──────────────────────────┘
```

**Disguise and lock**
- The code derives 512 bits. The first 256 are the verifier (stored with the salt). The second 256 are the AES key, which is never stored.
- Unlocking always runs both derivations (real and decoy), so timing does not reveal which code exists.
- The app auto-locks after 2 minutes idle or when the tab is hidden. Quick exit locks and replaces history.
- The anonymous Supabase session is stored only inside the encrypted vault, through a custom auth storage adapter.

**Decoy code**
- The city search treats input in exactly three ways: a city name shows its forecast (unknown text shows "No city found"); her real code opens her real profile; the decoy code opens a plain, empty "My notes" page (never the SaveHewan app). There is never a "wrong PIN" message.
- Both codes are checked against PBKDF2 verifiers with a constant-time comparison. The codes are never stored or logged.
- Each profile has its own object store and its own key: `c1` (real) and `c2` (decoy). A decoy session holds a handle only to `c2`, so it cannot read, change or delete real data.
- A duress copy (`c3`) of her trusted people is encrypted under a key that both codes can unwrap. On decoy unlock, the app shows only the "My notes" page (`DecoyNotes.tsx`; the SaveHewan chunk is never loaded) and calls the same `send-alert` function as the real silent alert, with `trigger: 'decoy'`. No sound, toast or hint on screen. Notes written there are kept only in `c2`.
- Proof for judges: the console logs `[demo] decoy: silent alert sent`, and with `?demo=1` a small note says the same.

**Share flow**
1. Her phone uploads ciphertext together with `code_hash = sha256('savehewan-share:' + code)`.
2. The centre types the code, which calls `request_share`.
3. Realtime notifies her phone, with a 6-second poll as fallback, and the consent sheet opens.
4. If she says Yes, her phone wraps the key with the centre's RSA public key (`grant_share`).
5. Stop sharing (`revoke_share`) nulls the ciphertext and the wrapped key. The counsellor's view closes.

Codes are single-use and expire after 24 hours. Clients have no UPDATE or DELETE rights on `shares`: every state change goes through a SECURITY DEFINER RPC that checks the caller.

**Hewan, in order**
1. **Crisis check** (`src/lib/safety/keywords.ts`, the one reviewed file) runs on the phone, then again on the server, before any AI call.
   - Violence danger shows the danger card at once: silent alert, 991, 7711.
   - Self-harm shows a support card ("You matter…") with Talk to a person and 7711. That message is **never sent to the AI**.
   - The Edge Functions use an identical copy (`supabase/functions/_shared/keywords.ts`, made by `npm run sync:keywords`). A unit test fails if the two differ.
2. Phone numbers, IDs, emails and names are hidden before sending. Her bubble says "Number hidden before Hewan reads it".
3. The `hewan` Edge Function calls Gemini (`@google/genai`, `ai.models.generateContent`) with a fixed system instruction, a 15-second timeout, and a limit of 20 messages per 10 minutes per anonymous session. It receives only the current conversation, which the phone holds in memory. It stores no chat text anywhere; only event names such as `hewan_reply` and `hewan_danger` are counted in `events`.
4. The reply is checked on the server and again on the phone: numbers other than 991 / 7711 and links are removed, and long replies are cut. An empty answer or a failure shows the safe fallback.
5. Every reply has action chips: Talk to a person, plus one that fits (Keep proof safe, Find a place, or Silent alert).

The 7 starter chips (Is this abuse?, Is my proof enough?, Where can I go?, What happens if I report?, Someone is threatening me online, After sexual assault, Talk to a person) give **vetted, pre-written answers** and never call the AI. The abuse check stays a rule-based 5-question flow.

If the phone is offline, the server is unreachable or no key is set, Hewan says "Hewan's AI is offline right now" and shows the chips. The crisis cards still work, because they run on the phone. The chat lives only in React state and is cleared on Exit, refresh, auto-lock and decoy unlock.

**USSD.** The `*`-joined input path is replayed through one state machine (`_shared/ussd.ts`), shared by the Edge Function and the browser simulator.

## 5. Do No Harm: answers

1. **If the abuser picks up her phone, what can they see?**
   - A working weather site called "Weather": its name, icon, tab title and install prompt all match.
   - Every in-app screen lives at `/`, so browser history shows nothing.
   - There are no notifications and no "wrong PIN" message. A wrong code is just "No city found".
   - Quick exit is one tap. Auto-lock happens after 2 minutes or when the tab is hidden.
   - If she is forced to open the app, the decoy code shows an empty "My notes" page, with no sign of SaveHewan, and silently alerts her trusted people.
2. **What is the least data we collect and still help?**
   - No account, name or phone number for her.
   - A story is a few choices: type, when, and sub-city (never GPS). Words and a voice note are optional.
   - Trusted people stay encrypted on her phone. They reach the server only at the moment an alert is sent.
   - Alerts carry the sub-city only, unless she turns on exact location.
   - The server's `events` table holds an event name and language, and is deleted after 30 days.
3. **Where is data stored and who can read it?**
   - On her phone, in IndexedDB, encrypted with AES-256-GCM under a key derived from her code.
   - On the server, only ciphertext. A centre can read a share only after her Yes, using its own private key, and every open is logged and shown to her.
   - RLS limits each share row to her device and the matching centre.
4. **What does our AI do when someone is in danger?**
   - The AI is not asked. Reviewed rules run first, on the phone and on the server, and show the danger card at once.
   - Self-harm messages show a support card with Talk to a person and 7711, and are never sent to the AI.
   - Otherwise Gemini writes a short reply under fixed rules (no verdicts, no invented numbers or services). The reply is filtered before she sees it, and every reply offers Talk to a person. The starter chips use reviewed, pre-written answers only.
   - See [Hewan evaluation](#hewan-evaluation) for measured recall.
5. **Does it work in her language, on her phone?**
   - Amharic first, plus Afaan Oromoo and English, with a switch on every main screen.
   - Light, installable PWA with self-hosted fonts and no third-party scripts.
   - USSD for basic phones without internet.
6. **How does she withdraw consent and delete everything?**
   - **Stop sharing** works at any time: the server deletes the ciphertext and the wrapped key, and the counsellor's view closes.
   - **Weather → Settings → Reset app** erases everything on the phone, with a clear warning that it cannot be recovered.
   - Expired shares are wiped by pg_cron every 10 minutes.

## 6. Going live: USSD

1. **Aggregator.** Sign with a USSD aggregator that supports Ethiopian networks.
   - Point its callback at `https://<ref>.supabase.co/functions/v1/ussd`.
   - It posts `sessionId, serviceCode, phoneNumber, text` as a form or JSON, and must send the `x-ussd-secret` header.
2. **Short code.** Apply through the aggregator for a short code on **Ethio Telecom** and **Safaricom Ethiopia**. Each operator has its own approval and content review.
3. **Zero-rating.** Work with partners (operators, NGOs, the ministry) to make the sessions free to the user, and the PWA data too where possible.
4. **SMS.** Before turning off the mock, replace it with a real provider in `_shared/sms.ts` (the interface is `send(to, text)`).
5. **Before launch:**
   - Load-test the replay logic.
   - Have the domain lead and native speakers review every menu text (`_shared/ussdText.ts`).
   - Confirm that the phone number is never stored. Today it is only masked in logs.

## 7. Sample data

Everything below is synthetic and must be replaced with verified data before launch.

| What | Where | Marking |
|---|---|---|
| 12 services (medical, legal, counselling, shelter, work and money support) in Addis sub-cities | `src/lib/sampleData.ts`, `supabase/seed.sql` | `(sample)` in every name, hours and phone `[verify]`, `is_sample = true` |
| 3 centres ("Lideta One-Stop Centre", "Yeka One-Stop Centre", "Free legal aid clinic, Arada") | `src/lib/content.ts` (`CENTRE_NAMES`), seed | `(sample)`, `is_sample = true` |
| Shelter address | never shown | "Address shared by phone after a safety check" |
| Hewan chip answers | `src/lib/i18n` (prototype copy) and `extra.ts` (new: online threats, after sexual assault, self-harm card); `supabase/seed.sql` `knowledge` is no longer read by the hewan function | `reviewed_by = 'team prototype v1'`; needs domain-lead review |
| Weather data on the disguise page | `src/features/disguise/weatherData.ts` | invented, not a forecast |
| Hewan eval sentences | `scripts/eval/hewan-tests.csv` | `starter-synthetic` |
| SMS sending | `_shared/sms.ts` | mock provider; logs a masked number only |
| Learn-game copy | `src/lib/content.ts` | from the prototype, plus 2 new questions (child marriage / FGM, trafficking); needs domain review |
| Dig deeper card decks and Your rights | `src/lib/decks.ts` | rights cards use only the legal facts in the organisers' deck; EWLA `[verify contact]`; footer "Reviewed by: [legal lead name]"; needs legal-lead review |
| Insight counts on `/insights` | `_shared/insights.ts` (`syntheticRows`), seed | labelled SYNTHETIC on the page, `synthetic = true` in the table |

New copy that was not in the prototype, including Amharic and Afaan Oromoo strings that need native-speaker review, is listed in [docs/NEW_COPY_REVIEW.md](docs/NEW_COPY_REVIEW.md).

## Hewan evaluation

`npm run eval:hewan` runs the crisis check on `scripts/eval/hewan-tests.csv` and reports **violence** and **self-harm** separately. Labels: `violence` (or `danger`), `selfharm`, `violence+selfharm`, `safe`. Add synthetic or consented sentences only.

Current set (54 sentences, 5 Dec 2026):

| check | lang | recall | false alarms |
|---|---|---|---|
| violence | am | 85.7% | 11.1% |
| violence | en | 88.9% | 6.7% |
| violence | om | 83.3% | 0% |
| violence | **all** | **86.4%** | **6.3%** |
| self-harm | all three | 100% (12 of 12) | 0% |

The script prints every miss and every false alarm. A false alarm only shows a card, which is safer than a miss.
The self-harm sentences were written together with the self-harm list, so 100% says only that the list covers them, **not** that it would catch real messages.
These numbers come from a small starter set and are **not** a claim about real-world accuracy.

## 8. Security checklist status

| Item | Status |
|---|---|
| No secrets in repo; `.env.example`; AI key only in Edge Function env | Done |
| RLS on every table | Done in SQL. **Not yet tested live** with a second device and a second centre. |
| CSP and `Referrer-Policy: no-referrer` in `vercel.json`; no trackers | Done. The production build was tested under the CSP. |
| Logs hold events only | Done. Phone numbers are masked. No error tracking is installed. |
| Input validation; parameterised queries | Done (supabase-js / RPC parameters, length and format checks in SQL) |
| Quick exit, auto-lock, decoy, reset tested | Done (automated browser test) |
| Hewan resists prompt injection | Partly. Gemini now writes free text. Defences: the system instruction tells it to ignore instructions in her message; crisis messages never reach it; it gets no stored data, only the scrubbed current chat; every reply is filtered (no numbers but 991 / 7711, no links, length cap). A determined user can still make it say odd things to herself. |
| Sample records visibly marked; no real personal data | Done |
| Lighthouse: installable, accessibility ≥ 90, Slow 3G | Accessibility 100, best practices 100 on the weather page. Not yet measured on a real Slow 3G device. |

## 9. Known limits (honest list)

- **Not deployed yet.** The Supabase and Vercel paths are written and type-checked (`deno check` passes for every function), but have not run against a live project.
- **SMS is a mock.** Alerts and "call me back" requests are logged (masked) and not delivered.
- **The client timer cannot fire while the app is locked or closed.** In the demo-speed or local timer, that is a limit. With Supabase configured, `checkin-tick` on pg_cron fires it on the server.
- **USSD danger option** shows 991 and 7711 but cannot alert trusted people. Basic-phone users have no trusted-people registration yet.
- **Voice notes stay on the phone.** They are not included in a share; only the duration is sent.
- `/learn` is no longer public: it redirects to the weather screen, so nothing in the browser history names SaveHewan.
- **New Amharic and Afaan Oromoo strings** need native-speaker review (see `docs/NEW_COPY_REVIEW.md`).
- **Audio clips are not recorded yet.** The Listen button uses a phone voice only where one exists for the language (most phones have none for Amharic or Afaan Oromoo), otherwise it says "coming soon". Clip ids: screen names (`home`, `help`, …), card ids (`rights-1`, …), `quiz-<level>-<n>`; add `public/audio/{am,om,en}/<id>.mp3` and rebuild.
- **Insights counts are thin by design.** In-app stories are counted only if she ticks the opt-in, and only when online; USSD reports add the type but no sub-city. The "fewer than 10" rule plus secondary suppression is a simple, documented rule, not a formal disclosure audit. The one-count-per-device-per-day limit is per Edge Function instance (best effort).
- **Offline:** tested in Chrome with the service worker and airplane mode. The SMS fallback opens the phone's SMS app; it cannot send by itself. Leaving the Learn game for Find a safe place returns to the Learn map, not the card you were on.
- **The public USSD demo page** signs in anonymously (in memory) to call the server. Server-sent SMS is reserved for the aggregator.
