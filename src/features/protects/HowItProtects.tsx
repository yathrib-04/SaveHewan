import { useEffect, type ReactNode } from 'react';

const QA: [string, ReactNode][] = [
  ['1. If the abuser picks up her phone, what can they see?',
    <>A working weather site called “Weather” (name, icon, tab title and install prompt). No notifications, no history of in-app screens (every in-app screen lives at <code>/</code>), and the back button never reveals a screen. Her secret code, typed into the city search, opens SaveHewan; any other text is a normal city search and there is never a “wrong PIN” message. <b>Quick exit</b> (one tap) and <b>auto-lock</b> (2 minutes idle, or the moment the tab is hidden) return to the weather and drop every decrypted value, chat and form from memory. A <b>decoy code</b> opens only a plain, empty “My notes” page (no sign of SaveHewan) and silently alerts her trusted people. Calls to 991/7711 warn first that they appear in the call log.</>],
  ['2. What is the least data we collect and still help?',
    <>No account, no name, no phone number for her. A story is a few choices (type of abuse, where it happened, when, sub-city: never GPS), optional words, optional voice note. Trusted people stay encrypted on her phone. Her trusted people’s numbers go to the server only to send an alert (the silent alert, the decoy alert and the safety timer) and are never stored. An alert carries a sub-city only if she chose it just then (where she is now, or where she is going), and her exact location only if she allows it; the silent alert and the decoy send it without storing it. The timer keeps that location encrypted, updated to her latest position while the app is open, and deletes it when she taps “I am OK” or once the alert is sent. These alerts come from our gateway phone, not her number, so they start with her code word and nickname if she adds them; the timer keeps it encrypted and deletes it the same way. The server keeps <code>events</code> rows with an event name and language: no text, names, numbers or locations, deleted after 30 days. If she ticks “Add my story to anonymous counts”, only her sub-city and the type(s) of abuse are sent, once; a database trigger adds them to a monthly counter and blanks them on the event row.</>],
  ['3. Where is data stored and who can read it?',
    <>On her phone, in IndexedDB, encrypted with AES-256-GCM. The key comes from her code through PBKDF2-SHA256 (150,000 iterations) and is never stored; only a verifier and a salt are. To share, her phone encrypts the story with a fresh one-time key and uploads <b>ciphertext only</b>. After she taps “Allow”, her phone wraps that key with the centre’s RSA-OAEP public key; the centre’s private key never leaves the counsellor’s browser. The server never holds a plain key, so it cannot read the story. Row Level Security limits each share to her anonymous device and the one centre she chose. “Stop sharing” deletes the ciphertext and the wrapped key.</>],
  ['4. What does our AI do when someone is in danger?',
    <>It is not asked. One reviewed keyword file (Amharic, Afaan Oromoo, English) is checked first, on the phone and again on the server. Violence returns the danger card (silent alert, 991, 7711) at once; self-harm returns a support card (a person, 7711). Neither message is ever sent to the AI. Otherwise numbers, IDs, emails and names are hidden before anything leaves the phone, and the AI (Gemini, through a Supabase Edge Function; the key never reaches the browser) writes a short reply under a fixed safety instruction. Every reply is filtered on the server and again on the phone: no numbers except 991 and 7711, no links, a word limit, and “Talk to a person” always offered. The starter questions give pre-written, reviewed answers with no AI. No chat is stored anywhere; offline, Hewan shows those reviewed answers and the crisis check still runs.</>],
  ['5. Does it work in her language, on her phone, without internet?',
    <>Amharic first, plus Afaan Oromoo and English, switchable on every main screen. Every card, quiz question, Hewan reply and main screen has a Listen button: a recorded clip if the team has made one, otherwise the phone’s own voice <b>only if it has one for that language</b> (checked, not assumed), otherwise a short “coming soon” note. After one visit the service worker keeps the whole app on the phone: with no internet the weather disguise, unlock, story, proof, Learn game, Dig deeper, rights and the directory still work; the silent alert opens her own SMS app with the message ready (with a warning that it stays in sent messages); 991/7711 calls work; sharing and the safety timer say plainly that they need internet, and nothing is queued. API responses are never cached. For basic phones, a USSD menu runs on the same server logic.</>],
  ['6. How does she withdraw consent and delete everything?',
    <>Each share needs her “Yes” on her phone and can be stopped at any time; the counsellor’s view closes immediately and the code stops working (single use, 24 hours). Every access is logged and shown to her. “Settings → Reset app” on the weather page erases everything on the phone; we say clearly that it cannot be recovered. Expired shares are wiped by a scheduled job.</>],
];

/** For judges only (linked from the README). Not linked from her screens. */
export function HowItProtects() {
  useEffect(() => { document.title = 'How SaveHewan protects'; return () => { document.title = 'Weather'; }; }, []);
  return (
    <div className="min-h-full col py-8 flex flex-col gap-5 leading-relaxed">
      <div>
        <div className="text-[13px] tracking-[1.5px] text-muted font-semibold">SAVEHEWAN · FOR JUDGES</div>
        <h1 className="m-0 text-[30px] font-bold leading-tight">How it protects her: the Do No Harm answers</h1>
      </div>
      {QA.map(([q, a]) => (
        <section key={q} className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-1.5">
          <h2 className="m-0 text-[18px] font-bold">{q}</h2>
          <p className="m-0 text-[15px] text-[#3F3B37]">{a}</p>
        </section>
      ))}
      <section className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-1.5">
        <h2 className="m-0 text-[18px] font-bold">7. Anonymous insights (/insights): the privacy rule</h2>
        <p className="m-0 text-[15px] text-[#3F3B37]">The organisers’ deck names the lack of GBV data as a key gap. Partner organisations can sign in and see <b>counts only</b>, by sub-city × type of abuse × month. <b>Any count below 10 shows as “fewer than 10”</b> (zero included), and when a total would let someone work out a hidden count by subtraction, a second count is hidden too. The rule runs on the server, so small numbers never reach the browser. There is no free text, no date finer than a month, no device ID, and no way to open one person’s record. Counts come only from stories she chose to add and from USSD reports (type only). Demo data is labelled SYNTHETIC.</p>
      </section>
      <section className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-2">
        <h2 className="m-0 text-[18px] font-bold">Three levels of prevention (organisers’ framework)</h2>
        <ul className="m-0 pl-5 text-[15px] text-[#3F3B37] flex flex-col gap-1">
          <li><b>Before violence:</b> the Learn game and Dig deeper cards change norms (myths, the 8 forms of abuse, helping a friend), open to anyone at <code>/learn</code>.</li>
          <li><b>Right after:</b> Help now (silent alert, 991, 7711, places near her), My story told once, and share-once with a centre.</li>
          <li><b>Long term:</b> Rebuild: Work and money support (skills training, savings, livelihood) in Find a safe place, and Hewan points there.</li>
        </ul>
      </section>
      <section className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-2">
        <h2 className="m-0 text-[18px] font-bold">The survivor journey</h2>
        <ol className="m-0 pl-5 text-[15px] text-[#3F3B37] flex flex-col gap-1">
          <li><b>Recognition:</b> the Learn game and Hewan’s “Is this abuse?”.</li>
          <li><b>Safety and immediate care:</b> Help now, and the after-assault card (One-Stop Centre, no hour limits).</li>
          <li><b>Healing:</b> counselling referrals in Find a safe place and “Talk to a person”.</li>
          <li><b>Justice:</b> Your rights (plain-language legal facts, free legal aid) and share-once with a centre.</li>
          <li><b>Reintegration:</b> Rebuild (work and money support).</li>
          <li><b>Advocacy:</b> the Learn game is inside the unlocked app only; visiting <code>/learn</code> while locked returns to the weather screen.</li>
        </ol>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="m-0 text-[18px] font-bold">What is stored where</h2>
        <svg viewBox="0 0 720 300" role="img" aria-label="Diagram: her phone stores encrypted data; the server stores only ciphertext, wrapped keys and events; the centre browser holds the private key." className="w-full h-auto bg-white border border-line rounded-[18px]">
          <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5E5A55" /></marker></defs>
          {[
            { x: 20, title: 'Her phone (“Weather”)', lines: ['Story, proof, trusted people', 'AES-256-GCM, key from her code', 'Only verifier + salt stored', 'Share key, wrapped on “Yes”'] },
            { x: 260, title: 'Supabase (server)', lines: ['shares: ciphertext + wrapped key', 'access_log: action + time', 'events: name + language only', 'checkins: encrypted numbers, deleted'] },
            { x: 500, title: 'Centre browser', lines: ['RSA private key (not exportable)', 'Unwraps the share key', 'Decrypts in memory only', 'Closes on “Stop sharing”'] },
          ].map((b) => (
            <g key={b.x}>
              <rect x={b.x} y="40" width="200" height="200" rx="14" fill="#F8F7F5" stroke="#E3DED7" />
              <text x={b.x + 14} y="70" fontSize="15" fontWeight="700" fill="#222226">{b.title}</text>
              {b.lines.map((l, i) => <text key={i} x={b.x + 14} y={104 + i * 30} fontSize="12" fill="#5E5A55">{l}</text>)}
            </g>
          ))}
          <path d="M222 120H256" stroke="#5E5A55" strokeWidth="2" markerEnd="url(#a)" /><text x="224" y="110" fontSize="10" fill="#5E5A55">cipher</text>
          <path d="M462 120H496" stroke="#5E5A55" strokeWidth="2" markerEnd="url(#a)" /><text x="464" y="110" fontSize="10" fill="#5E5A55">cipher</text>
          <path d="M496 190H462" stroke="#5E5A55" strokeWidth="2" markerEnd="url(#a)" /><text x="466" y="208" fontSize="10" fill="#5E5A55">pub key</text>
          <text x="20" y="266" fontSize="12" fill="#5E5A55">The server never gets a plain key, and gets a GPS position only if she chooses to share it.</text>
          <text x="20" y="284" fontSize="12" fill="#5E5A55">It never stores her name or chat text in readable form.</text>
        </svg>
      </section>
    </div>
  );
}
