import { useEffect, useState } from 'react';
import { BACKEND_MODE, publicApi } from '../../lib/backend/index.ts';

interface LogLine { dir: 'req' | 'res'; body: string; end?: boolean }
const PHONE = '+251900000000'; // synthetic test number (Test User 01)
const MASKED = '+2519••••••00';

/** Basic-phone simulator. Every key press goes to the REAL `ussd` function (or the same code locally). */
export function UssdDemo() {
  const api = publicApi();
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<'idle' | 'session' | 'ended'>('idle');
  const [screen, setScreen] = useState('Dial the SaveHewan code, then press Call.');
  const [sid, setSid] = useState('');
  const [code, setCode] = useState('');
  const [path, setPath] = useState<string[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = 'SaveHewan USSD demo'; return () => { document.title = 'Weather'; }; }, []);

  const send = async (sessionId: string, serviceCode: string, p: string[]) => {
    const text = p.join('*');
    setBusy(true);
    setLog((l) => [...l, { dir: 'req' as const, body: `sessionId=${sessionId}  phoneNumber=${MASKED}\nserviceCode="${serviceCode}"  text="${text}"` }].slice(-10));
    try {
      const res = await api.ussd({ sessionId, serviceCode, phoneNumber: PHONE, text });
      const end = res.startsWith('END ');
      setLog((l) => [...l, { dir: 'res' as const, body: res, end }].slice(-10));
      setScreen(res.slice(4));
      setPhase(end ? 'ended' : 'session');
    } catch {
      setLog((l) => [...l, { dir: 'res' as const, body: 'Network error', end: true }]);
      setPhase('ended'); setScreen('Connection problem.');
    } finally { setBusy(false); setInput(''); }
  };

  const call = () => {
    if (busy) return;
    if (phase === 'session') { if (!input) return; const p = [...path, input]; setPath(p); void send(sid, code, p); return; }
    if (/^\*\d{2,6}(\*\d+)*#$/.test(input)) {
      const s = 'ATU' + Math.random().toString(36).slice(2, 8).toUpperCase();
      setSid(s); setCode(input); setPath([]); setLog([]);
      void send(s, input, []);
    } else setInput('');
  };
  const endKey = () => { setPhase('idle'); setInput(''); setPath([]); setScreen('Dial the SaveHewan code, then press Call.'); };

  const header = phase === 'session' ? 'USSD session' : phase === 'ended' ? 'Session ended' : 'Ready';
  return (
    <div className="min-h-full bg-bg py-8 flex flex-col gap-[22px]" style={{ paddingLeft: 'max(18px, calc((100% - 1040px) / 2))', paddingRight: 'max(18px, calc((100% - 1040px) / 2))' }}>
      <div className="flex flex-col gap-1.5">
        <div className="text-[13px] tracking-[1.5px] text-ink-soft font-semibold">SAVEHEWAN · FOR BASIC PHONES</div>
        <h1 className="m-0 text-[32px] font-bold tracking-[-0.5px] leading-tight">No smartphone. No internet. Just dial.</h1>
        <p className="m-0 text-[16px] text-ink-soft leading-normal max-w-[640px]">Works like telebirr's *127#. Dial a code and the menu comes from our server. Try it: dial any code such as *123#, then press Call.</p>
      </div>
      <div className="flex flex-wrap gap-6 items-start">
        <div className="flex-[0_1_340px] min-w-[280px] bg-[#2A2A2E] rounded-[36px] px-[18px] py-[22px] flex flex-col gap-3.5">
          <div className="h-[250px] rounded-[14px] bg-[#C9D6B4] p-3 text-[#1F2A14] flex flex-col gap-2">
            <div className="flex justify-between text-[11px] font-semibold opacity-75"><span>{header}</span><span>{busy ? '…' : ''}</span></div>
            <div className="flex-1 text-[14px] leading-snug whitespace-pre-line overflow-hidden" aria-live="polite">{screen}</div>
            <div className="h-8 rounded-lg bg-[#E2EBD2] flex items-center px-2.5 text-[16px] font-semibold tracking-[1px]">{input}<span className="opacity-50">_</span></div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <button type="button" onClick={call} aria-label="Call or send" className="h-[50px] rounded-2xl border-0 bg-[#4FB286] text-[#0E1F17] text-[15px] font-bold">{phase === 'session' ? 'Send' : 'Call'}</button>
            <button type="button" onClick={() => setInput(input.slice(0, -1))} aria-label="Delete" className="h-[50px] rounded-2xl border-0 bg-[#45454B] text-white text-[15px] font-semibold">Del</button>
            <button type="button" onClick={endKey} aria-label="End" className="h-[50px] rounded-2xl border-0 bg-accent text-white text-[15px] font-bold">End</button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
              <button key={k} type="button" aria-label={k} onClick={() => input.length < 16 && setInput(input + k)} className="h-12 rounded-[14px] border-0 bg-[#3A3A40] text-white text-[21px] font-medium">{k}</button>
            ))}
          </div>
        </div>
        <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-3">
          <div className="bg-white border border-line rounded-[22px] p-[18px] flex flex-col gap-2.5">
            <div className="flex justify-between items-baseline gap-2.5 flex-wrap">
              <div className="text-[17px] font-bold">What our server sees</div>
              <div className="text-[12px] text-ink-soft">{BACKEND_MODE === 'supabase' ? 'USSD gateway ⇄ Supabase Edge Function "ussd"' : 'Local demo mode: the same ussd.ts logic, run in this browser'}</div>
            </div>
            {log.length === 0 && <div className="text-[14px] text-ink-soft leading-normal">Dial a code to start a session. Each step shows the request the gateway sends and the reply our server returns.</div>}
            {log.map((l, i) => (
              <div key={i} className={'flex flex-col gap-1 px-3 py-2.5 rounded-xl ' + (l.dir === 'req' ? 'bg-accent-tint' : l.end ? 'bg-accent-tint' : 'bg-[#EEF1F4]')}>
                <span className={'text-[11px] font-bold tracking-[1px] ' + (l.dir === 'req' ? 'text-ink-soft' : l.end ? 'text-accent-ink' : 'text-slate')}>{l.dir === 'req' ? 'REQUEST → SERVER' : 'RESPONSE ← SERVER'}</span>
                <span className="font-mono text-[12px] leading-normal whitespace-pre-wrap break-words">{l.body}</span>
              </div>
            ))}
          </div>
          <div className="text-[13px] text-ink-soft leading-relaxed">The phone number is masked and never stored with a report. CON means the menu continues and END closes the session. The exact format depends on the aggregator we connect through. Follow-up SMS use neutral wording only ("Your appointment code is …"). To go live we need a short code (aggregator, then approval) on Ethio Telecom and Safaricom Ethiopia, ideally free for users through our partners. Sending SMS is simulated (mock provider).</div>
        </div>
      </div>
    </div>
  );
}
