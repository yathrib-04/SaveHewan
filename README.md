# SaveHewan

**Tell it once. Stay safe. Stay hidden.**

SaveHewan is a safety app for women in Ethiopia facing violence. It looks and works like an ordinary weather app. Behind it, a survivor can send a silent alert, call for help, record what happened and share it with a support centre only when she chooses.

It runs in Amharic, Afaan Oromoo and English, works offline, and reaches basic phones through USSD.

**[Live app](https://savehewan.vercel.app/)** · [How it protects](https://savehewan.vercel.app/how-it-protects) · [USSD simulator](https://savehewan.vercel.app/ussd-demo) · [Counsellor screen](https://savehewan.vercel.app/centre)

🥈 2nd place, BRUH-Enat Women's Tech Innovation Hackathon 2026 (track: Reporting GBV and Accessing Support).

> [!NOTE]
> **Try it.** On first launch, set **2580** as the secret code and **1111** as the decoy. Type **2580** in the city search to open the app. Add `?demo=1` to the URL for demo hints. To start over, open **Settings → Reset app** on the weather page.

## The problem

58% of women in Ethiopia who experienced physical or sexual violence never told anyone. Only 27% sought help.
<sub>Source: Ethiopian Demographic and Health Survey figures, as presented by UN Women ([16 Days of Activism statement, December 2026](https://africa.com/apo/joint-statement-by-members-of-the-gender-equality-working-group-on-the-occasion-of-the-16-days-of-activism-against-genderbased-violence-2026)).</sub>

- **Phones are shared and checked.** A safety app is easy to find, and every call leaves a log.
- **Services are not connected.** A survivor repeats her story at every office.
- **Many women have no smartphone or data.**

## How SaveHewan helps

| | |
|---|---|
| **Hidden** | A working weather site. Her secret code, typed into the city search, opens the app. A decoy code opens a plain notes page and silently alerts her trusted people. |
| **Tell it once** | Her story and evidence stay encrypted on her phone. A centre can read them only after she approves, and she can stop sharing at any time. |
| **Any phone** | An installable web app that works offline, plus a USSD menu for basic phones. |

## Features

| Feature | Description |
|---|---|
| **Silent alert** | One tap sends an SMS to her trusted people with her location. It opens with a code word and her nickname, so they know it is really her. Offline, her own SMS app opens with the message ready. |
| **Emergency calls** | Police (991), the national GBV hotline (7711) and verified services, each with a warning that the call will show in her call log. |
| **Safe places** | Services by need (medical, legal, counselling, shelter) and by sub-city. Shelter addresses are never shown. |
| **Tell your story once** | Five short steps, saved encrypted. She shares through a one-time code, approves on her phone, and sees each time the centre opens it. |
| **Proof stamp** | Photos and notes get a SHA-256 fingerprint and timestamp, with a printable evidence summary. |
| **Hewan, AI companion** | Answers questions in three languages. A crisis check runs on the phone first, personal details are removed, and every reply offers a real person. Nothing is stored. |
| **Safety timer** | If she does not check in on time, her trusted people are alerted. It runs on the server, so it works even if her phone is off. |
| **Learn** | A five-level game and card decks on recognising abuse, helping a friend, safety planning, online safety and legal rights, with audio. |
| **USSD menu** | Danger numbers, nearby help and story reporting for basic phones. |
| **Counsellor screen** | Centres read a shared story only after her consent. Their private key never leaves their browser. |
| **Anonymous insights** | Partners see monthly counts by sub-city and type of abuse. Counts under 10 are hidden. |

## Verified support services

| Service | Number | Source |
|---|---|---|
| Police | **991** | BRUH-Enat organisers' training |
| National GBV hotline (EWLA with Ethio Telecom) | **7711** | [Addis Fortune](https://addisfortune.news/lawyers-association-inaugurates-national-hotline), [UNFPA Ethiopia](https://ethiopia.unfpa.org/en/news/ethiopian-women-lawyers-association-ewla-championing-justice-and-empowerment-gbv-survivors) |
| ELiDA, women-led NGO | **943** | Team call-test, 12 Dec 2026 |
| EWLA free legal aid office, Addis Ababa | **+251 11 550 8783** | [EWLA](https://ewla-et.org/about-us/) |

Other services in the app are marked sample entries until confirmed with partners.

## Privacy and safety

- **Nothing to find.** The app, its icon and its tab title all say "Weather". Screens never appear in browser history. It locks after 2 minutes idle or when she switches away.
- **No account.** No name, email or phone number. Sign-in is anonymous.
- **Encrypted on her phone.** AES-256-GCM with a key derived from her code (PBKDF2-SHA256, 150,000 iterations). The key is never stored.
- **The server cannot read her story.** It holds only ciphertext and a key wrapped for the centre she approves. Row-level security protects every table.
- **Alerts reveal only what she allows.** Numbers are used to send and never stored. Her exact location is included only if she allows it.
- **Safe AI.** Danger and self-harm messages are never sent to the AI. Replies are filtered, and chats are never stored.
- **Minimal logs.** An event name and a language, deleted after 30 days. No analytics, trackers or notifications.
- **Her control.** Stop sharing deletes the shared copy at once. Share codes expire in 24 hours. Reset app erases everything on the phone.

## Architecture

```mermaid
flowchart TB
  subgraph phone["Her phone: web app shown as Weather"]
    ui["React + TypeScript"]
    wc["Web Crypto"]
    idb[("IndexedDB<br/>encrypted")]
    ui --> wc --> idb
  end
  subgraph supa["Supabase"]
    db[("Postgres + row-level security")]
    fn["Edge Functions<br/>hewan, send-alert, checkin, ussd, insights"]
    cron["pg_cron<br/>safety timer"]
  end
  gem["Gemini API"]
  sms["SMS gateway"]
  centre["Centre browser"]
  basic["Basic phone (USSD)"]

  ui -- "encrypted share" --> db
  ui -- "alerts, chat" --> fn
  fn --> gem
  fn --> sms
  cron --> fn
  centre -- "decrypts after consent" --> db
  basic --> fn
```

The phone and the server share their safety logic (`supabase/functions/_shared/`), so both run the same checks.

## Tech stack

React 18 · TypeScript · Vite 8 (PWA) · Tailwind CSS 4 · Web Crypto · Dexie (IndexedDB) · Supabase (Postgres, Realtime, Edge Functions, pg_cron) · Gemini · Vercel

## Getting started

Requires Node.js 22.18 or newer.

```bash
git clone https://github.com/yathrib-04/SaveHewan.git
cd SaveHewan
npm install
cp .env.example .env.local
npm run dev        # http://localhost:5173
```

With empty Supabase values, the app runs in **local demo mode**: everything stays in the browser and no SMS is sent.

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | `.env.local` | Supabase project. Empty means local demo mode. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Edge Function secrets | Hewan's AI replies (`gemini-3.5-flash`). |
| `SMS_PROVIDER` | Edge Function secret | `smsgate`, `textbee` or `mock` (default, sends nothing). |
| `SMSGATE_USERNAME`, `SMSGATE_PASSWORD` | Edge Function secrets | SMS Gateway for Android credentials. |
| `SMS_DAILY_LIMIT` | Edge Function secret | Daily SMS cap across all users (default 40). |
| `CHECKIN_SECRET`, `CRON_SECRET`, `USSD_SHARED_SECRET` | Edge Function secrets | Safety timer encryption, scheduled jobs, USSD access. |

Secrets live only on the server, never in a `VITE_` variable.

### Deploy the backend

```bash
supabase link --project-ref <project-ref>
supabase db push
psql "$DATABASE_URL" -f supabase/seed.sql
supabase secrets set GEMINI_API_KEY=<key> GEMINI_MODEL=gemini-3.5-flash SMS_PROVIDER=mock \
  CHECKIN_SECRET=<32+ chars> USSD_SHARED_SECRET=<secret> CRON_SECRET=<secret>
supabase functions deploy hewan send-alert checkin count-story insights
supabase functions deploy ussd checkin-tick --no-verify-jwt
```

Before `db push`, add the project URL and cron secret to Vault (`project_url`, `cron_secret`). Then turn on **Anonymous sign-ins** under Auth → Providers.

### Real SMS

Alerts are sent through an Android phone with an Ethiopian SIM running [SMS Gateway for Android](https://sms-gate.app):

1. Install the app, turn on **Cloud server** and allow it to send SMS.
2. Copy the username and password from its Cloud Server section.
3. Run `supabase secrets set SMS_PROVIDER=smsgate SMSGATE_USERNAME=<user> SMSGATE_PASSWORD=<password>`.


### Checks

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## Quality

- **Speed:** Lighthouse mobile performance 99. Unlock in 0.6 s; alerts leave the phone within about 2 s.
- **Accessibility:** Lighthouse 95–100. Amharic first, large tap targets, one question per screen, audio on every screen.
- **Crisis check:** 86% recall and 6% false alarms on violence, and 12 of 12 on self-harm, across 54 synthetic test sentences in three languages.

## Known limitations

- SMS alerts run through one gateway phone with a daily cap. "Sent" means the gateway accepted the message, not that it was delivered.
- USSD runs in a simulator; it is not yet on a live short code.
- The service directory and centres are sample data for Addis Ababa.
- The crisis check is keyword-based and tested only on synthetic sentences.
- New translations and legal and medical content await expert review.
- The free Gemini tier allows 20 AI replies a day; the starter answers always work.
- No independent security review yet.
- A forgotten code cannot be recovered, by design.

## Roadmap

- **Next 3 months:** pilot with a One-Stop Centre and EWLA, native-speaker and expert review, user testing through partners, security audit.
- **Next 6 months:** an Ethiopian SMS provider with a registered sender name, a live USSD short code, data hosted in Ethiopia, and a directory beyond Addis Ababa.
- **Later:** a vetted helper network run by partners, Tigrinya and more languages, a native Android app, and an on-device danger classifier.

## Team

Teyiba Aman · Ekram Shemsu · Entisar Elias · Hikma Oumer

Thanks to UN Women, ALX Ethiopia, MiNT, Enat Bank, and the BRUH-Enat mentors and organisers.

## Disclaimer

> [!IMPORTANT]
> SaveHewan does not replace emergency services. **If you are in danger, call 991. For GBV support, call 7711.**

License: MIT.
