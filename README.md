# SaveHewan

A safety app for women in Ethiopia facing violence. On the phone it looks and behaves like a weather
site called **Weather**. Her secret code, typed into the city search, opens SaveHewan.

Languages: Amharic (default), Afaan Oromoo and English. It is an installable PWA, and basic phones get a USSD menu.

- Judges' page with the Do No Harm answers and a "what is stored where" diagram: **`/how-it-protects`**
- USSD simulator: **`/ussd-demo`**
- Counsellor (centre) screen: **`/centre`**
- Public learning game, with no code needed: **`/learn`**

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
- Hewan uses the danger rules and keyword intents only, with no AI.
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
npm run eval:hewan       # danger-detection recall / false-alarm rate per language
npm run build            # tsc + vite build + PWA service worker
```

## 2. Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | frontend | Project URL. Empty means local demo mode. |
| `VITE_SUPABASE_ANON_KEY` | frontend | Public anon key. RLS protects every table. |
| `VITE_DEMO_SPEED` | frontend | `1` makes the safety timer run at 1 minute = 1 second, on the client. |
| `VITE_DEMO_HINTS` | frontend | `1` shows dashed "Demo only" hints and a link to the counsellor screen. **Never on for real users.** |
| `ANTHROPIC_API_KEY` | Edge Function secret | Hewan's label step. Never in the frontend. |
| `HEWAN_MODEL` | Edge Function secret | Defaults to `claude-opus-5-5`. |
| `SMS_PROVIDER` | Edge Function secret | `mock` (default) logs a masked number and sends nothing. |
| `USSD_SHARED_SECRET` | Edge Function secret | The aggregator sends it in `x-ussd-secret`. Only such calls can trigger an SMS. |
| `CHECKIN_SECRET` | Edge Function secret | 32+ random characters. Encrypts trusted-people numbers held by the server timer. |

`.env`, `.env.local` and all `.env.*` files except `.env.example` are git-ignored.

## 3. Connect Supabase (two devices, server timer, AI)

```bash
supabase link --project-ref <ref>
# 1. Vault secrets used by pg_cron. Run these in the SQL editor BEFORE pushing migration 2:
#    select vault.create_secret('https://<ref>.supabase.co', 'project_url');
#    select vault.create_secret('<service-role-key>', 'service_role_key');
supabase db push                         # schema + RLS + RPCs + pg_cron jobs
psql "$DATABASE_URL" -f supabase/seed.sql   # synthetic services, centres, reviewed answers
supabase secrets set ANTHROPIC_API_KEY=... SMS_PROVIDER=mock CHECKIN_SECRET=... USSD_SHARED_SECRET=...
supabase functions deploy hewan send-alert checkin checkin-tick
supabase functions deploy ussd --no-verify-jwt
```

- In the dashboard, under **Auth → Providers**, turn on **Anonymous sign-ins**. Her phone is an anonymous user.
- Put the URL and anon key in `.env.local` (or in Vercel project env) and rebuild.

**Link a demo centre account.** Create a user under Auth → Users, with email and password, using a synthetic address. Then run:

```sql
insert into public.centre_members (user_id, centre_id)
values ('<that user id>', '00000000-0000-4000-8000-000000000201');  -- Lideta One-Stop Centre (sample)
```

Sign in on `/centre`. The browser creates a non-exportable RSA-OAEP key pair, keeps the private key
in its own IndexedDB, and publishes the public key to `centres.public_key_jwk`.

`supabase/seed.sql` is generated from `src/lib/sampleData.ts` by `node scripts/gen-seed.ts`. Do not edit it by hand.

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
 │  profile a / b(decoy) / x     │ ◀── Realtime ── │  checkins (enc. numbers) │ ──▶ │ unwrap → decrypt in memory│
 │ Share: one-time AES key,      │   "requested"   │  knowledge (reviewed)    │     │ log_open() on each view   │
 │  wrapped with centre pub key  │                 │ RPCs: request/grant/deny/│     └───────────────────────────┘
 │  only after her "Yes"         │  wrapped key ─▶ │  revoke/log_open         │
 │ Hewan: danger rules → scrub → │                 │ Edge Functions:          │     BASIC PHONE
 │  keywords → (server) label    │ ── scrubbed ──▶ │  hewan (rules, then AI   │     ┌───────────────────────────┐
 │ Auth session: inside vault    │     text        │   picks a label only)    │ ◀── │ *code# via aggregator     │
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
- It opens an empty profile `b`.
- A duress copy (`x`) of her trusted people is encrypted under a key that both codes can unwrap. This lets the decoy send a silent alert to her real trusted people.

**Share flow**
1. Her phone uploads ciphertext together with `code_hash = sha256('savehewan-share:' + code)`.
2. The centre types the code, which calls `request_share`.
3. Realtime notifies her phone, with a 6-second poll as fallback, and the consent sheet opens.
4. If she says Yes, her phone wraps the key with the centre's RSA public key (`grant_share`).
5. Stop sharing (`revoke_share`) nulls the ciphertext and the wrapped key. The counsellor's view closes.

Codes are single-use and expire after 24 hours. Clients have no UPDATE or DELETE rights on `shares`: every state change goes through a SECURITY DEFINER RPC that checks the caller.

**Hewan, in order**
1. Reviewed danger rules (`supabase/functions/_shared/dangerRules.ts`) run on the phone, then again on the server.
2. A match returns the danger card (silent alert, 991, 7711) instantly.
3. Otherwise, numbers, IDs, emails and names are removed from the message.
4. Keyword intents are tried.
5. Only if no keyword matches does the AI choose **one label** from a fixed list, using structured JSON output.
6. The answer text always comes from the reviewed `knowledge` table. The AI never writes what she reads.

The provider sits behind one interface (`hewan/llm.ts`). Without a key, a message that matches no keyword gets the reviewed fallback answer.

**USSD.** The `*`-joined input path is replayed through one state machine (`_shared/ussd.ts`), shared by the Edge Function and the browser simulator.

## 5. Do No Harm: answers

1. **If the abuser picks up her phone, what can they see?**
   - A working weather site called "Weather": its name, icon, tab title and install prompt all match.
   - Every in-app screen lives at `/`, so browser history shows nothing.
   - There are no notifications and no "wrong PIN" message. A wrong code is just "No city found".
   - Quick exit is one tap. Auto-lock happens after 2 minutes or when the tab is hidden.
   - If she is forced to open the app, the decoy code shows an empty app and silently alerts her trusted people.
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
   - Otherwise the AI only picks a label. Its answers come from reviewed text.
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
| 9 services (medical, legal, counselling, shelter) in Addis sub-cities | `src/lib/sampleData.ts`, `supabase/seed.sql` | `(sample)` in every name, hours and phone `[verify]`, `is_sample = true` |
| 3 centres ("Lideta One-Stop Centre", "Yeka One-Stop Centre", "Free legal aid clinic, Arada") | `src/lib/content.ts` (`CENTRE_NAMES`), seed | `(sample)`, `is_sample = true` |
| Shelter address | never shown | "Address shared by phone after a safety check" |
| Hewan answers | `supabase/seed.sql` `knowledge`, from the prototype copy | `reviewed_by = 'team prototype v1'`; needs domain-lead review |
| Weather data on the disguise page | `src/features/disguise/weatherData.ts` | invented, not a forecast |
| Hewan eval sentences | `scripts/eval/hewan-tests.csv` | `starter-synthetic` |
| SMS sending | `_shared/sms.ts` | mock provider; logs a masked number only |
| Learn-game and topic copy | `src/lib/content.ts` | from the prototype; needs domain review |

New copy that was not in the prototype, including Amharic and Afaan Oromoo strings that need native-speaker review, is listed in [docs/NEW_COPY_REVIEW.md](docs/NEW_COPY_REVIEW.md).

## Hewan evaluation

`npm run eval:hewan` runs the danger rules on `scripts/eval/hewan-tests.csv`. Add synthetic or consented sentences only.

Current starter set (41 sentences):

| lang | recall (danger caught) | false alarms |
|---|---|---|
| am | 85.7% | 16.7% |
| en | 88.9% | 12.5% |
| om | 83.3% | 0% |
| **all** | **86.4%** | **10.5%** |

The script prints every miss and every false alarm. A false alarm only shows the safety card, which is safer than a miss.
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
| Hewan resists prompt injection | The AI only returns a label from a fixed enum, so it cannot print free text. It has no user data. |
| Sample records visibly marked; no real personal data | Done |
| Lighthouse: installable, accessibility ≥ 90, Slow 3G | Accessibility 100, best practices 100 on the weather page. Not yet measured on a real Slow 3G device. |

## 9. Known limits (honest list)

- **Not deployed yet.** The Supabase and Vercel paths are written and type-checked (`deno check` passes for every function), but have not run against a live project.
- **SMS is a mock.** Alerts and "call me back" requests are logged (masked) and not delivered.
- **The client timer cannot fire while the app is locked or closed.** In the demo-speed or local timer, that is a limit. With Supabase configured, `checkin-tick` on pg_cron fires it on the server.
- **USSD danger option** shows 991 and 7711 but cannot alert trusted people. Basic-phone users have no trusted-people registration yet.
- **Voice notes stay on the phone.** They are not included in a share; only the duration is sent.
- **The public `/learn` page names SaveHewan**, as in the prototype. A shared phone could show it in history.
- **New Amharic and Afaan Oromoo strings** need native-speaker review (see `docs/NEW_COPY_REVIEW.md`).
- **Audio clips are not recorded yet.** The Listen button says "coming soon" until mp3 files exist in `public/audio/{am,om,en}/`.
- **The public USSD demo page** signs in anonymously (in memory) to call the server. Server-sent SMS is reserved for the aggregator.
