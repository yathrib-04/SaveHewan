import { useEffect, type ReactNode } from 'react';

const QA: [string, ReactNode][] = [
  ['1. If the abuser picks up her phone, what can they see?',
    <>A working weather site called “Weather” (name, icon, tab title and install prompt). No notifications, no history of in-app screens (every in-app screen lives at <code>/</code>), and the back button never reveals a screen. Her secret code, typed into the city search, opens SaveHewan; any other text is a normal city search and there is never a “wrong PIN” message. <b>Quick exit</b> (one tap) and <b>auto-lock</b> (2 minutes idle, or the moment the tab is hidden) return to the weather and drop every decrypted value, chat and form from memory. A <b>decoy code</b> opens an empty profile and silently alerts her trusted people. Calls to 991/7711 warn first that they appear in the call log.</>],
  ['2. What is the least data we collect and still help?',
    <>No account, no name, no phone number for her. A story is a few choices (type, when, sub-city: never GPS), optional words, optional voice note. Trusted people stay encrypted on her phone and go to the server only at the moment an alert is sent. Alerts carry the sub-city only, unless she turns on exact location. The server keeps <code>events</code> rows with an event name and language: no text, names, numbers or locations, deleted after 30 days.</>],
  ['3. Where is data stored and who can read it?',
    <>On her phone, in IndexedDB, encrypted with AES-256-GCM. The key comes from her code through PBKDF2-SHA256 (150,000 iterations) and is never stored; only a verifier and a salt are. To share, her phone encrypts the story with a fresh one-time key and uploads <b>ciphertext only</b>. After she taps “Yes, allow”, her phone wraps that key with the centre’s RSA-OAEP public key; the centre’s private key never leaves the counsellor’s browser. The server never holds a plain key, so it cannot read the story. Row Level Security limits each share to her anonymous device and the one centre she chose. “Stop sharing” deletes the ciphertext and the wrapped key.</>],
  ['4. What does our AI do when someone is in danger?',
    <>It is not asked. A reviewed list of danger words and phrases in Amharic, Afaan Oromoo and English is checked first, on the phone and again on the server; a match returns the danger card (silent alert, 991, 7711) instantly. Personal data (numbers, IDs, emails, names) is hidden before anything leaves the phone. The AI only <b>chooses</b> which reviewed answer fits; it never writes the text she reads, cannot see any data, and anything it returns outside the allowed labels is ignored. No chat is stored anywhere.</>],
  ['5. Does it work in her language, on her phone?',
    <>Amharic first, plus Afaan Oromoo and English, switchable on every main screen, with pre-recorded audio clips where available. Installable PWA, self-hosted fonts, no third-party scripts, light pages for slow 3G. For basic phones, a USSD menu (no internet) runs on the same server logic.</>],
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
          <text x="20" y="275" fontSize="12" fill="#5E5A55">The server never gets a plain key or a GPS position, and never stores her name or chat text.</text>
        </svg>
      </section>
    </div>
  );
}
