# SaveHewan

**Tell it once. Stay safe. Stay hidden.**

A survivor-centred safety web app for women in Ethiopia, disguised as an ordinary weather app. It works in Amharic, Afaan Oromoo and English, offline, and on basic phones through USSD.

**[Live demo](https://savehewan.vercel.app/)** · [How it protects (for judges)](https://savehewan.vercel.app/how-it-protects) · [USSD simulator](https://savehewan.vercel.app/ussd-demo) · [Counsellor screen](https://savehewan.vercel.app/centre)

Built for the BRUH-Enat Women's Tech Innovation Hackathon 2026, track: Reporting GBV and Accessing Support.

> [!NOTE]
> **For judges: demo codes.** The first time the app opens, it asks you to choose a secret code and an optional decoy code. Choose **2580** as the secret code and **1111** as the decoy. After that, type **2580** in the city search to open the app; **1111** opens the decoy. In real use, each woman sets her own codes the first time.
>
> - Open [savehewan.vercel.app/?demo=1](https://savehewan.vercel.app/?demo=1) to see demo hints and a link to the counsellor screen.
> - To see a real SMS arrive, add a phone you have with you as a trusted person, then tap **Help now → Send silent alert → Send alert now**. The SMS arrives from the gateway phone (see [Real SMS](#real-sms-for-the-silent-alert-the-decoy-code-and-the-safety-timer)).
> - Already set up with other codes in this browser? On the weather page, open **Settings → Reset app**.

<!-- TODO: uncomment when docs/readme/demo.gif exists.
<p align="center"><img src="docs/readme/demo.gif" width="300" alt="Weather screen, secret code typed into the city search, SaveHewan home, then Exit back to the weather"></p>
-->
> **TODO (GIF):** 10–15 second recording: weather screen → type the secret code → home → Exit back to weather. Save as `docs/readme/demo.gif`.

---

## The problem

**58%** of women in Ethiopia who experienced physical or sexual violence never told anyone or sought help. Only **27%** sought help.
<sub>Source: Ethiopian Demographic and Health Survey figures, as presented by UN Women ([16 Days of Activism statement, December 2026](https://africa.com/apo/joint-statement-by-members-of-the-gender-equality-working-group-on-the-occasion-of-the-16-days-of-activism-against-genderbased-violence-2026)).</sub>

Three barriers keep women silent:

- **Phones are shared and checked.** A safety app on the home screen is easy to find, and every call leaves a log.
- **Services are not linked.** A survivor repeats her story at every office: police, health centre, legal aid.
- **Many women have no smartphone or data.** An app-only service leaves them out.

## Our solution: three pillars

**Hidden.** On the outside it is a weather site called "Weather", with city search, hourly and 5-day forecasts (sample data) and a settings menu. Her secret code, typed into the city search, opens SaveHewan. A decoy code opens a plain "My notes" page with no trace of SaveHewan and quietly alerts her trusted people. One tap on **Exit** returns to the weather.

**Tell it once.** Her story and proof stay encrypted on her phone. A centre can read them only after she approves on her own phone. She sees each time the centre opens them, and she can stop sharing at any time.

**Any phone.** An installable web app that works offline after the first visit, plus a USSD menu for basic phones. The USSD server logic and a simulator are built; a live short code is on the roadmap.

## Features

| Feature | What it does |
|---|---|
| **Help now** | **Silent alert by SMS:** one tap on **Send alert now** and the server sends the SMS to all her trusted people, like the decoy and the safety timer: nothing opens on screen and nothing stays in her sent messages. Offline, if sending fails, or if she taps **Use my SMS app**, her own SMS app opens instead with her trusted people already addressed and the same message written. Where she is comes from her phone at that moment, not from setup, because she may be far from her usual area: "[Word]. [Her nickname]. I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer. My location on Google Maps: [map link]" (first a code word she agreed on with them in advance, then her nickname, each only if she set it on the trusted people screen; the word appears alone, never labelled, so they know it is really her). The location is ready within about 2 seconds: the phone's latest position first, replaced by a precise GPS fix if one comes. If the phone cannot find her (or she switches location off), she can pick where she is now and the message says "I am near [sub-city]". Her usual area is never sent: her trusted people already know it, and she may be somewhere else. Her exact location passes through the server only to be put in the SMS: it is never stored or logged. In the SMS app fallback, a warning comes first (the SMS will stay in her sent messages) and she presses Send herself; it needs no data and works offline. With several trusted people, there is also one button per person, in case a group SMS does not reach everyone. **Call 991, 7711 or a verified service** (ELiDA 943, EWLA legal aid office): before dialling, a warning that the call will show in her call log, with the option to send a silent alert instead. **Find a safe place:** services by need (medical, legal, counselling, a safe place to stay, work and money support) and by sub-city. Shelter addresses are never shown, only "Address shared by phone after a safety check". |
| **Tell your story once** | Five short steps, one question per screen: what happened (the 8 forms of abuse from the organisers' training), where (home, online, work, other), when, which sub-city, then optional words or a voice note of up to 2 minutes. Saved encrypted on the phone. To share, she picks a centre and gets a one-time code (single use, valid 24 hours). When the counsellor enters it, a consent prompt appears on her phone. After her yes, an access log shows each time the centre opened it, and **Stop sharing** ends access. |
| **Proof stamp** | Each photo or note gets a SHA-256 fingerprint and a timestamp, and is stored encrypted. A printable evidence summary lists every item with its time and full fingerprint. |
| **Hewan, AI companion** | Answers in Amharic, Afaan Oromoo or English. Eight starter questions (such as "Is this abuse?" and "After sexual assault") give vetted, pre-written answers with no AI. For free text, the crisis and self-harm check runs on the phone before anything is sent, personal details are hidden, and the AI is called only from our server. Replies are filtered, and every reply offers **Talk to a person**. The chat lives only in memory: Exit, lock or refresh clears it. |
| **Safety timer** | She picks 5, 15 or 30 minutes, or her own time up to 4 hours, and can add 30 minutes, and says which sub-city she is going to. If she does not check in, her trusted people get the alert with that sub-city. She can also choose to share her exact location: it is updated to her latest position while the app is open, and deleted when she taps "I am OK" or once the alert is sent. With the backend connected, the timer runs on the server, so it fires even if her phone is switched off. The server checks once a minute, so the alert can arrive up to a minute after the time runs out. |
| **Learn game** | Five levels in strict order (Know the signs, Not your fault, Money and control, Safe online, Getting help), 12 questions with explanations, and a certificate after level 5. **Dig deeper** has five card decks: Recognise abuse, Help a friend, Make a safety plan, Stay safe online, and Your rights, which uses only the legal facts from the organisers' training. Everything is in all three languages, with a **Listen** button. |
| **Instant SOS guide** | Step-by-step set-up of the phone's own lock-screen emergency features: Android Emergency SOS (press the power button 5 times) and iPhone Back Tap with a Shortcut, plus the basic-phone USSD route. |
| **USSD menu** | A stateless menu in three languages: I am in danger (shows 991 and 7711), help near me (sample services), save my story (type and time, with a one-time code), and "Is this abuse?". The same code runs in the `ussd` Edge Function and in the simulator at `/ussd-demo`. |
| **Offline mode** | After one visit, the weather page, unlocking, every screen, the Learn game, the directory snapshot and the crisis check work without data. Sharing, the server timer and Hewan's AI replies need internet and say so. Nothing sensitive is queued for later. |
| **Counsellor screen** | At `/centre`, a centre signs in, enters her code, and reads the story only after her yes. The centre's private key is created in its own browser and cannot be exported. |
| **Anonymous insights** | At `/insights`, partner organisations see counts by month, sub-city and type of abuse. Any count under 10 shows as "fewer than 10", and a second count is hidden when a total would reveal it. The rule runs on the server. Counts come only from stories she chose to add and from USSD reports. Demo data is labelled SYNTHETIC. |

The silent alert, the decoy alert and the safety timer are sent by the server: one tap for the silent alert, and none for the other two, because she cannot press Send herself in those moments. With `SMS_PROVIDER=smsgate` they arrive as real SMS, sent from an Android phone with an Ethiopian SIM that runs the [SMS Gateway for Android](https://sms-gate.app) app (see [Real SMS for the silent alert, the decoy code and the safety timer](#real-sms-for-the-silent-alert-the-decoy-code-and-the-safety-timer)). All three carry exactly the same message (code word, nickname, then the message), and the code word and nickname matter here because the SMS come from that phone's number, not hers. If she has no nickname yet, the alert screen offers a link to add one. The decoy waits at most about 1.5 seconds for her location, never with a prompt, so the alert leaves her phone within about 2 seconds. Without a provider the server uses a mock that sends nothing.

<!-- TODO: uncomment when the screenshots exist (current UI, synthetic data only).
<p>
  <img src="docs/readme/home-phone.png" width="200" alt="Home screen on a phone">
  <img src="docs/readme/help-now-phone.png" width="200" alt="Help now: silent alert, 991, 7711, find a safe place">
  <img src="docs/readme/hewan-danger-phone.png" width="200" alt="Hewan showing the danger card">
</p>
<p><img src="docs/readme/share-desktop.png" width="820" alt="Sharing a story with a centre on desktop"></p>
-->
> **TODO (screenshots):** three phone screenshots (375 px wide): home, Help now, Hewan danger card; one desktop screenshot (1440 px): share with a centre. Save them in `docs/readme/`.

## Verified support services

| Service | Number | Source | Last call-tested |
|---|---|---|---|
| Police | **991** | BRUH-Enat organisers' training | TODO: date |
| Ambulance (Addis Ababa) | **907** | [gov.uk: Ethiopia, getting help](https://www.gov.uk/foreign-travel-advice/ethiopia/getting-help) | TODO: date |
| National GBV hotline, run by EWLA with Ethio Telecom (Amharic, Afaan Oromoo, Tigrigna) | **7711** | [Addis Fortune](https://addisfortune.news/lawyers-association-inaugurates-national-hotline) · [UNFPA Ethiopia](https://ethiopia.unfpa.org/en/news/ethiopian-women-lawyers-association-ewla-championing-justice-and-empowerment-gbv-survivors) | TODO: date |
| National anti-trafficking hotline (with IOM support), toll-free, 4 languages | **8797** | [UN Ethiopia](https://ethiopia.un.org/en/node/293683) | TODO: date |
| EWLA free legal aid office, Addis Ababa | **+251 11 550 8783** | [EWLA: About us](https://ewla-et.org/about-us/) | TODO: date |
| ELiDA, women-led NGO supporting women | **943** | Team call-test | 12 Dec 2026 |

Inside the app, Help now shows 991 and 7711, plus ELiDA (943) and the EWLA legal aid office under "More verified support", each behind the call-log warning. All other services in the app are synthetic sample entries, marked `(sample)` and `[verify]`, until verified with partners.

## Safe by design

Our answers to the organisers' six Do No Harm questions, taken from what the code does today.

| Question | Our answer |
|---|---|
| **1. If someone picks up her phone, what can they see?** | A weather site. Its name, tab title and install name all say "Weather", and its icon is a sun and a cloud. Every in-app screen uses the address `/`, so browser history shows nothing. A wrong code just says "No city found"; there is no PIN screen. The app locks after 2 minutes idle or the moment she switches away, and locking drops the key and all decrypted data. If she is forced to open it, the decoy code shows a plain notes page and silently alerts her trusted people. |
| **2. What is the least data we collect and still help?** | No account, name or phone number for her. Her phone signs in anonymously, and even that session is kept inside her encrypted storage. A story is a few choices plus a sub-city, never GPS; words and a voice note are optional. Trusted people stay encrypted on her phone. Numbers reach the server only to send an alert (silent alert, decoy, safety timer) and are never stored. Alerts carry a sub-city only if she chose it just now, plus her exact location, nickname and code word only if she set them; the silent alert and the decoy send them without storing them; the timer keeps them encrypted and deletes them when she checks in or once the alert is sent. Her usual area is never put in an alert. Server events hold an event name and a language, and are deleted after 30 days. |
| **3. Where is data stored and who can read it?** | On her phone, in IndexedDB, encrypted with AES-256-GCM under a key derived from her code (PBKDF2-SHA256, 150,000 iterations). The key is never stored. On the server, only share ciphertext and, after her yes, the share key wrapped with the chosen centre's RSA-OAEP public key. Only that centre's browser holds the private key. Row-level security limits each share to her device and that centre. Every open is logged and shown to her. |
| **4. What does the AI do when someone is in danger?** | The AI is not asked. A reviewed keyword check runs on her phone and again on the server. Danger words show the danger card at once: silent alert, 991, 7711. Self-harm words show a support card with Talk to a person and 7711, and that message is never sent to the AI. Otherwise Gemini answers under fixed rules (no legal or medical verdicts, no invented services, no numbers except 991 and 7711), and the reply is filtered again before she sees it. |
| **5. Does it work in her language, on her phone?** | Amharic by default, plus Afaan Oromoo and English. An installable web app, about 1.2 MB cached on the first visit, with self-hosted fonts and no third-party scripts. It works offline after one visit. Basic phones without data get the USSD menu. |
| **6. How does she withdraw consent and delete everything?** | **Stop sharing** works at any time: the server deletes the ciphertext and the wrapped key, and the counsellor's view closes. Share codes expire after 24 hours, and a scheduled job wipes expired shares every 10 minutes. On the phone, **Settings → Reset app** on the weather page erases everything, after a clear warning that it cannot be undone. |

**Our server never holds a story it can read: only ciphertext and keys wrapped for the centre she approves.**

- **No accounts** for her: no email, no phone number, no password.
- **No analytics or trackers.** The Content Security Policy allows scripts only from our own site.
- **No notifications.** The app never asks for notification permission.
- **Event-only logs.** Logs hold event names such as `hewan_reply` or `alert_sos`, never chat text or stories. Phone numbers are masked.
- **Auto-lock** after 2 minutes idle or when the tab is hidden. **Exit** locks at once.
- **Row-level security on every table.** Clients cannot update or delete share rows; every change goes through a database function that checks the caller.
- **Secrets only on the server.** The Gemini key and all other secrets are Edge Function secrets, never in browser code.

## How it works

### Architecture

```mermaid
flowchart TB
  subgraph phone["Her phone: installable web app, shown as Weather"]
    ui["React + TypeScript screens"]
    wc["Web Crypto<br/>PBKDF2, AES-256-GCM, RSA-OAEP, SHA-256"]
    idb[("IndexedDB via Dexie<br/>ciphertext only")]
    sw["Service worker<br/>offline after first visit"]
    ui --> wc --> idb
  end

  subgraph supa["Supabase"]
    db[("Postgres + row-level security<br/>shares, access log, timers, events")]
    rt["Realtime<br/>share status"]
    fn["Edge Functions<br/>hewan, send-alert, checkin, checkin-tick,<br/>ussd, count-story, insights"]
    cron["pg_cron<br/>timer tick, cleanup"]
  end

  gem["Gemini API"]
  sms["SMS gateway<br/>(Android phone, or mock)"]
  centre["Centre browser at /centre<br/>private key never leaves it"]
  basic["Basic phone<br/>USSD aggregator"]

  ui -- "share ciphertext, wrapped key" --> db
  rt -- "centre asked for access" --> ui
  ui -- "scrubbed chat, decoy alert, timer" --> fn
  fn -- "server-side only" --> gem
  fn --> sms
  fn --> db
  cron --> fn
  centre -- "code request, decrypt in browser" --> db
  basic --> fn
```

Edge Functions cannot import browser code, so the logic both sides need (the Hewan pipeline, crisis keywords, USSD menu, insights rule, abuse types) lives in `supabase/functions/_shared/` and the app imports it from there. The phone and the server always run the same checks.

Without Supabase settings, the app runs in **local demo mode**: the same interface backed by the browser only (see [Run it locally](#run-it-locally)).

### Share with consent

```mermaid
sequenceDiagram
  autonumber
  actor W as Her phone
  participant S as Supabase
  participant C as Centre browser
  W->>W: Encrypt story with a fresh AES key, create one-time code
  W->>S: Upload ciphertext and a hash of the code (no key)
  Note over W,C: She gives the code to the counsellor
  C->>S: request_share(hash of code)
  S-->>W: Realtime update, centre asked
  W->>W: Consent prompt, Allow or Deny
  alt She allows
    W->>S: grant_share(key wrapped with centre public key)
    S-->>C: Wrapped key and ciphertext
    C->>C: Unwrap with private key, decrypt in memory
    C->>S: log_open, shown in her access log
  else She denies
    W->>S: deny_share, ciphertext deleted
  end
  W->>S: Stop sharing, revoke_share
  S-->>C: Ciphertext and key deleted, view closes
```

The server stores only `sha256('savehewan-share:' + code)`, never the code itself. Codes are single use and expire after 24 hours.

### Hewan's safety pipeline

```mermaid
flowchart LR
  m["Her message"] --> k{"Crisis check<br/>on phone, then server"}
  k -- "danger" --> d["Danger card<br/>silent alert, 991, 7711"]
  k -- "self-harm" --> s["Support card<br/>Talk to a person, 7711<br/>never sent to the AI"]
  k -- "neither" --> p["Hide numbers, emails,<br/>ID numbers, names"]
  p --> a["Gemini on the server<br/>fixed safety instructions"]
  a --> f["Output filter<br/>only 991 and 7711, no links, short"]
  f --> c["Reply and action chips<br/>Talk to a person, plus one that fits"]
```

- The keyword list is one reviewed file, `src/lib/safety/keywords.ts`. The Edge Functions use a generated copy, and a unit test fails if the two differ.
- The server allows 20 messages per 10 minutes per anonymous session and times out after 15 seconds. A timeout, an empty answer, a used-up AI quota or a missing key gives a safe fallback with the starter chips.
- The model runs with minimal thinking, so a reply takes about 2 seconds. Safety does not depend on the model thinking: the crisis check runs first on her phone, and the output filter checks every reply.

### Crisis check: measured, not assumed

`npm run eval:hewan` runs the crisis check on 54 synthetic sentences in `scripts/eval/hewan-tests.csv`. Results on 11 December 2026:

| Check | Recall | False alarms |
|---|---|---|
| Violence, Amharic | 85.7% | 11.1% |
| Violence, Afaan Oromoo | 83.3% | 0% |
| Violence, English | 88.9% | 6.7% |
| **Violence, all** | **86.4%** | **6.3%** |
| Self-harm, all | 100% (12 of 12) | 0% |

This is a small starter set, not a claim about real-world accuracy. The self-harm sentences were written alongside the self-harm list, so 100% only shows the list covers them. The script prints every miss so reviewed phrases can be added.

## Tech stack

Versions are from `package.json` and the Edge Function imports.

| Technology | Version | Why we chose it |
|---|---|---|
| React + TypeScript | React 18.3, TypeScript 5.9 | Typed, testable screens. Inside the app, screens switch in memory, so no URL ever names one. |
| Vite + vite-plugin-pwa (Workbox) | Vite 8.4, plugin 2.0 | Fast builds and a generated service worker. Code splitting keeps partner and judge pages off her phone. |
| Tailwind CSS | 4.3 | One small design system, mobile first, no runtime CSS. |
| Web Crypto API | built into the browser | AES-256-GCM, PBKDF2-SHA256, RSA-OAEP 2048 and SHA-256 with no extra crypto library to ship or trust. |
| Dexie (IndexedDB) | 4.4 | Simple, reliable on-device storage for encrypted records; works offline. |
| Supabase | supabase-js 2.120 | Postgres with row-level security, Realtime for the consent prompt, Edge Functions (Deno) for server-only secrets, pg_cron for the safety timer, and anonymous sign-in so she needs no account. |
| Gemini through an Edge Function | `@google/genai` ^3.7, model set by `GEMINI_MODEL` (`gemini-3.5-flash` in `.env.example`) | Free-text replies in the three languages. The key never reaches the browser, and the model can be changed with one secret. |
| Self-hosted fonts | Fontsource Inter and Noto Sans Ethiopic 5.3 | Ge'ez script support with no font CDN. |
| Vitest, ESLint | Vitest 5.1, ESLint 10.16 | Unit tests and linting. |
| Vercel (frontend hosting) | `vercel.json` | Static hosting with security headers: CSP, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`. |

## Run it locally

### Prerequisites

- **Node.js 22.18 or newer**, with npm. Several dev tools require Node 22, and the eval and seed scripts run TypeScript files directly, which Node supports from 22.18. We develop on Node 26.
- **Supabase CLI** and `psql`, only if you connect a backend.

### Start in local demo mode

```bash
git clone https://github.com/yathrib-04/SaveHewan.git
cd SaveHewan
npm install
cp .env.example .env.local   # leave the Supabase values empty
npm run dev                  # http://localhost:5173
```

With the Supabase values empty, everything runs inside one browser and nothing leaves the device:

- Open `/centre` in a second tab of the same browser to play the counsellor.
- The silent alert shows "Alert sent (demo: no real SMS)"; **Use my SMS app** opens your SMS app as usual. Decoy and timer alerts are not sent, and the timer runs on the phone.
- Hewan's crisis check and starter answers work; free text gets "Hewan's AI is offline right now".
- The USSD simulator runs the same menu code in the browser. Insights use synthetic data.

### Environment variables

| Variable | Set in | What it does |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env.local` | Supabase project URL. Empty means local demo mode. |
| `VITE_SUPABASE_ANON_KEY` | `.env.local` | The project's publishable (anon) key. Public by design; row-level security protects every table. |
| `VITE_DEMO_SPEED` | `.env.local` | `1` runs the safety timer at demo speed (1 minute = 1 second), on the phone. Opening the app with `?demo=1` does the same without a rebuild. |
| `GEMINI_API_KEY` | Edge Function secret | Key for Hewan's free-text replies. Never in a `VITE_` variable. |
| `GEMINI_MODEL` | Edge Function secret | Required, no default. We use `gemini-3.5-flash`: in our tests on 12 Dec 2026 it answered in about 2 seconds with minimal thinking, while `gemini-3.8-flash` took 40 to 75 seconds per reply, longer than Hewan's 15-second limit. On a free-tier key Google allows only 20 requests per day per project for this model; turn on billing for anything beyond a demo. |
| `SMS_PROVIDER` | Edge Function secret | `smsgate` or `textbee` send real SMS through the gateway phone; `mock` (the default) logs a masked number and sends nothing. |
| `SMSGATE_USERNAME`, `SMSGATE_PASSWORD` | Edge Function secrets | Shown in the SMS Gateway for Android app under Cloud Server. Needed when `SMS_PROVIDER=smsgate`. `SMSGATE_DEVICE_ID` is optional. |
| `TEXTBEE_API_KEY` | Edge Function secret | API key from the textbee dashboard, when `SMS_PROVIDER=textbee`. `TEXTBEE_DEVICE_ID` is optional. |
| `SMS_DAILY_LIMIT` | Edge Function secret | Optional, default 40: real SMS per 24 hours across all users, so a public demo cannot drain the SIM. |
| `USSD_SHARED_SECRET` | Edge Function secret | The USSD aggregator sends it in the `x-ussd-secret` header. Only those calls can trigger an SMS. |
| `CHECKIN_SECRET` | Edge Function secret | 32 or more random characters. Encrypts what the server timer holds until it ends: trusted-people numbers, and her location and name if she gave them. |
| `CRON_SECRET` | Edge Function secret and Vault (`cron_secret`) | Lets pg_cron call `checkin-tick`. |

Supabase gives Edge Functions their project URL and server key automatically. `.env`, `.env.local` and every `.env.*` file except `.env.example` are git-ignored.

### Connect Supabase

```bash
supabase link --project-ref <project-ref>

# First, in the SQL editor (pg_cron reads these from Vault):
#   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
#   select vault.create_secret('<cron-secret>', 'cron_secret');

supabase db push                              # schema, RLS policies, database functions, pg_cron jobs
psql "$DATABASE_URL" -f supabase/seed.sql     # synthetic directory, centres and insight counts

supabase secrets set GEMINI_API_KEY=<your-key> GEMINI_MODEL=gemini-3.5-flash SMS_PROVIDER=mock \
  CHECKIN_SECRET=<32+-random-chars> USSD_SHARED_SECRET=<secret> CRON_SECRET=<cron-secret>

supabase functions deploy hewan send-alert checkin count-story insights
supabase functions deploy ussd checkin-tick --no-verify-jwt   # each checks its own secret
```

### Real SMS for the silent alert, the decoy code and the safety timer

The server sends these alerts through an Android phone with an Ethiopian SIM and SMS credit, using the free, open-source [SMS Gateway for Android](https://sms-gate.app) app. No sender name has to be registered, because the SMS go out as ordinary messages from that SIM.

1. On the Android phone, install SMS Gateway for Android from [sms-gate.app](https://sms-gate.app). Open it, turn on **Cloud server**, keep the default **Sign Up** tab and confirm (no email or phone number needed), then allow it to send SMS. Keep the phone charged and online.
2. In the app, open the **Cloud Server** section and note the username and password it shows.
3. Set the secrets (the provider name and both credentials):

```bash
supabase secrets set SMS_PROVIDER=smsgate SMSGATE_USERNAME=<username> SMSGATE_PASSWORD=<password> SMS_DAILY_LIMIT=40
```

4. Test: add a phone you have with you as a trusted person, set a nickname and code word, then tap **Help now → Send silent alert → Send alert now**, type the decoy code, or start a 1-minute safety timer and do not check in. The gateway app's Messages list shows each SMS as Sent, Delivered or Failed. "Failed" with a generic failure usually means the gateway SIM has no credit or no signal.

The [textbee](https://textbee.dev) app works the same way: `SMS_PROVIDER=textbee TEXTBEE_API_KEY=<key>`. Never commit the credentials or the gateway phone's number. To go back to the mock, run `supabase secrets set SMS_PROVIDER=mock`.

Then:

1. In the Supabase dashboard, under **Auth → Providers**, turn on **Anonymous sign-ins**.
2. Put the project URL and publishable key in `.env.local` and restart `npm run dev`.
3. **Demo centre account:** create a user under **Auth → Users** with a synthetic email, then link it to a sample centre:
   ```sql
   insert into public.centre_members (user_id, centre_id)
   values ('<user-id>', '00000000-0000-4000-8000-000000000201');  -- Lideta One-Stop Centre (sample)
   ```
4. **Demo partner account for `/insights`:** create another user, then:
   ```sql
   insert into public.insight_partners (user_id, org) values ('<user-id>', 'Demo partner (sample)');
   ```

Schema changes go in a new numbered file under `supabase/migrations/`.

### Checks

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm test               # vitest: crypto, Hewan pipeline, USSD, alerts, Learn order, insights rule, offline SMS
npm run eval:hewan     # crisis check recall and false alarms
npm run build          # type-check, production build and service worker in dist/

# Edge Functions (Deno is fetched by npx):
cd supabase/functions && npx -y deno@latest check --no-lock */index.ts
```

After editing `src/lib/safety/keywords.ts`, run `npm run sync:keywords`. After editing `src/lib/sampleData.ts`, run `node scripts/gen-seed.ts` to regenerate `supabase/seed.sql` and the offline directory snapshot.

## Accessibility and languages

- **Amharic first.** The app opens in Amharic; Afaan Oromoo and English are one tap away. All copy is stored as English, Amharic and Afaan Oromoo together, so no screen can miss a language.
- **Listen button.** It plays a recorded clip if one exists, otherwise a phone voice, but only if one matches the language, otherwise it says audio is coming soon. No clips are recorded yet.
- **Icons** on the main actions and on picture choices such as "Where did it happen?".
- **One question per screen** in the story and the quiz.
- **Large tap targets:** main actions are 60–72 px high and most buttons at least 44 px.
- **Reduced motion:** the background video does not play when the phone asks for reduced motion.

**Lighthouse** 13.7, mobile, on a local production build, 11 December 2026:

| Screen | Accessibility | Best practices |
|---|---|---|
| Weather page | 100 | 100 |
| First set-up | 100 | 100 |
| Home (unlocked) | 95 | 100 |

Open issues: low contrast on the subtitle of the orange Help now card, and the language and Exit buttons have accessible names that differ from their visible text.

**Speed.** Measured on the live site with a slowed phone profile (4× slower processor, fast 4G), 12 December 2026. Our goal is under 2 seconds for every action.

| Action | Time |
|---|---|
| Weather page loads (Lighthouse mobile performance 99) | 1.7 s |
| Secret code → home | 0.6 s |
| Opening a screen, saving, Exit → weather | under 0.1 s |
| Decoy code → "My notes" page | 0.4 s |
| Decoy code → alert leaves her phone (GPS slowed to 10 s) | 2.1 s |
| Silent alert → her location in the message (GPS slowed to 10 s) | 1.9 s |
| Silent alert: tap **Send alert now** → request reaches the server | 0.5 s |
| Hewan answer from the AI | about 2 s (varies on the free tier) |

Outside the app: the gateway phone takes about 7 seconds to pick up each server SMS (silent alert, decoy, timer), and the safety timer is checked once a minute.

**Translation review.** The base copy comes from the team's prototype. Every string added since then is listed in the team's translation review list (kept outside the repository) for review. None of those strings has been signed off by a native speaker yet.

## Project structure

```text
src/
  app/          gate (weather → unlock), app shell, in-memory navigation, decrypted session
  features/     one folder per screen: disguise, home, help, safe, hewan, checkin, learn,
                setup, centre, ussd-demo, insights, protects
  components/   shared UI, Listen button, background video
  lib/          crypto, encrypted storage, backends (Supabase or local demo), i18n,
                content, card decks, crisis keywords, sample data
supabase/
  migrations/   schema, row-level security, database functions, pg_cron jobs
  functions/    Edge Functions; _shared/ holds the code the browser also uses
  seed.sql      synthetic directory, centres and insight counts (generated)
scripts/        Hewan eval, keyword sync, seed generator, icon generator
public/         icons, offline directory snapshot, audio folders, background video
docs/           screenshots
```

## Honest limitations

- **Server SMS runs on one Android phone.** With `SMS_PROVIDER=smsgate` (or `textbee`), the silent alert, the decoy alert and the safety timer send real SMS, but only while the gateway phone is on, charged and online, and within our daily limit. The gateway's cloud service passes the message text and numbers on to the phone, so it can read them. The SMS come from that phone's number, so they rely on her nickname and code word to show who needs help. This suits a demo and a small pilot, not a national service. An Ethiopian SMS company (for example AfroMessage) is the next step; its API is not public, so it is not connected yet. Without a provider, the server uses a mock that sends nothing.
- **"Alert sent" means the gateway accepted it, not that it was delivered.** A SIM with no credit or signal fails later, on the gateway phone. Delivery reports back to her screen are not built yet; "Use my SMS app" is always one tap away.
- **The SMS app fallback is not silent on screen.** Offline (or if sending fails) her SMS app opens and she presses Send herself, and the message stays in her sent messages until she deletes it. Group SMS links (`sms:` with several numbers) behave differently across Android and iPhone apps; the one-button-per-person list is the fallback. TODO: record the results of the real-phone tests (Android and iPhone).
- **USSD is not on a live short code.** It runs in the simulator and through the Edge Function. The "I am in danger" option shows 991 and 7711 but cannot alert trusted people, because basic-phone users cannot register them yet; its menu text must change before launch. A one-time code from "save my story" cannot be opened at a centre yet.
- **"Talk to a person" call-back is simulated.** Calling 7711 is the real route today.
- **A share carries the story and the proof list** (titles, times, fingerprints), not the photos or the voice note.
- **Stop sharing cannot undo reading.** It removes access, but a counsellor may already have read the story.
- **Hiding personal details is rule-based.** It catches phone numbers, emails, ID-like codes and capitalised names in Latin script. Names written in Ge'ez script are not caught.
- **Hewan's AI has a small free quota.** On a free-tier Gemini key, Google allows 20 requests per day for the whole project; after that Hewan falls back to the starter chips until the next day. Billing on the key's Google project removes this limit.
- **The crisis check is keyword matching.** It misses some messages (see the eval above) and was tested only on synthetic sentences.
- **Content is not reviewed yet.** New Amharic and Afaan Oromoo copy needs native speakers. Your rights needs the legal lead, the after-assault answer needs the medical lead, and the self-harm card and crisis keywords need the domain lead.
- **No recorded audio yet.** Listen uses the device's own voice when it has one for the language; on devices without an Amharic or Afaan Oromoo voice it says "coming soon".
- **Sample data.** The directory (12 services) and the 3 centres are synthetic, and cover Addis Ababa only. The weather forecasts are invented.
- **The first set-up screen shows the SaveHewan name.** She sees it once, when she installs the app.
- **Data cost.** A 1.4 MB background video loads on the unlocked screens. It is not cached and does not play offline.
- **Without the backend**, the timer runs on the phone and cannot fire while the app is closed or locked.
- **Forgotten code means lost data.** There is no recovery by design; Reset app is the only way back in.
- **Not yet reviewed by outsiders.** The row-level security policies and Edge Functions have had no independent security review or penetration test. Rate limits are kept in memory per function instance.
- **Insights are thin by design.** Stories count only if she opts in and is online; USSD reports add a type but no sub-city. "Fewer than 10" with secondary suppression is a simple documented rule, not a formal disclosure audit.

## What's next

**Next 3 months**
- Pilot with one One-Stop Centre and EWLA.
- Full native-speaker review of all three languages, and recorded audio for every screen.
- Usability testing with women through partner organisations.
- An independent security review.

**Next 6 months**
- Live USSD short code: an aggregator, then approval on Ethio Telecom and Safaricom Ethiopia, then free access through partners.
- An Ethiopian SMS company in place of the gateway phone, with a registered sender name, so server alerts scale and come from a known sender.
- Data hosted in Ethiopia.
- A counsellor dashboard aligned with the National GBV Case Management Guideline.
- A directory beyond Addis Ababa.

**Later**
- A helper network trained, vetted and supervised by partner organisations, never paid strangers.
- Tigrinya and more languages.
- A native Android app for lock-screen triggers.
- An on-device danger classifier trained on Amharic and Afaan Oromoo data.
- Privacy-safe insights shared with government partners.

## Team and acknowledgements

| Name | GitHub |
|---|---|
| Teyiba Aman | TODO |
| Ekram Shemsu | TODO |
| Entisar Elias | TODO |
| Hikma Oumer | TODO |

Thanks to UN Women, ALX Ethiopia, MiNT, Enat Bank, and the BRUH-Enat mentors and organisers.

## Disclaimer and license

> [!IMPORTANT]
> SaveHewan is a hackathon prototype. It does not replace emergency services. **If you are in danger, call 991. For GBV support, call 7711.**

License: MIT. TODO: add a `LICENSE` file to the repository root.
