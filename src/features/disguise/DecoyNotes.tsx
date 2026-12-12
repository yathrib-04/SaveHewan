import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Plus, StickyNote } from 'lucide-react';
import { makeSurvivorApi } from '../../lib/backend/index.ts';
import { Vault, type Unlocked } from '../../lib/db.ts';
import { DEMO } from '../../lib/demo.ts';
import { getQuickLocationSilently } from '../../lib/location.ts';
import { vaultAuthStorage, type DuressCopy } from '../../lib/vaultAuth.ts';

const IDLE_MS = 2 * 60 * 1000;
type AlertState = 'sending' | 'sent' | 'none' | 'failed';
interface Note { text: string; at: number }

/**
 * What the decoy code opens: a plain, empty "My notes" page in the weather site's style.
 * Nothing here belongs to SaveHewan (no name, menu or safety screens), and the SaveHewan
 * chunk is never loaded. On open it silently alerts her trusted people (the duress copy, c3)
 * with no sound, toast or change on screen. Notes are kept only in the decoy store (c2).
 * Her exact location is added only if she turned it on and had already allowed it: a location prompt
 * here would show the person forcing her that something is going on.
 */
export function DecoyNotes({ unlocked, onExit }: { unlocked: Unlocked; onExit: () => void }) {
  const vault = useMemo(() => new Vault(unlocked), [unlocked]);
  const [notes, setNotes] = useState<{ id: number; value: Note }[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [alert, setAlert] = useState<AlertState>('sending');

  // Load the decoy's own notes, then send the silent alert once.
  useEffect(() => {
    let dead = false;
    let close: (() => void) | undefined;
    void vault.list<Note>('note').then((n) => { if (!dead) setNotes(n); }).catch(() => {});
    (async () => {
      const copy = await vault.getDuressCopy<DuressCopy>();
      if (!copy?.contacts.length) {
        console.info('[demo] decoy: no trusted people saved in the real profile, so no alert to send');
        if (!dead) setAlert('none');
        return;
      }
      // Her position (about 1.5 s at most, never a prompt) is looked up while the connection opens.
      const where = copy.precise ? getQuickLocationSilently(1000) : Promise.resolve(null);
      const auth = (await vault.getOne<Record<string, string>>('auth')) ?? {};
      const api = makeSurvivorApi(vaultAuthStorage(vault, auth));
      close = () => api.close();
      const [location] = await Promise.all([where, api.ready().catch(() => undefined)]);
      const r = await api.sendAlert({ contacts: copy.contacts, subcity: copy.area, lang: copy.lang, trigger: 'decoy', location, from: copy.myName || null, code: copy.codeWord || null }).catch(() => null);
      console.info(r?.ok ? `[demo] decoy: silent alert sent${r.simulated ? ' (simulated: no SMS provider)' : ''}` : '[demo] decoy: silent alert failed');
      if (!dead) setAlert(r?.ok ? 'sent' : 'failed');
    })().catch(() => { if (!dead) setAlert('failed'); });
    return () => { dead = true; close?.(); };
  }, [vault]);

  // Same locking as the real app: 2 minutes idle, or the moment the page is hidden.
  useEffect(() => {
    let t = setTimeout(onExit, IDLE_MS);
    const bump = () => { clearTimeout(t); t = setTimeout(onExit, IDLE_MS); };
    const onHide = () => { if (document.visibilityState === 'hidden') onExit(); };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'input'] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', onHide);
    return () => { clearTimeout(t); evs.forEach((e) => window.removeEventListener(e, bump, { capture: true })); document.removeEventListener('visibilitychange', onHide); };
  }, [onExit]);

  const save = async () => {
    const text = (draft ?? '').trim();
    if (!text) { setDraft(null); return; }
    const value = { text, at: Date.now() };
    const id = await vault.add('note', value);
    setNotes((n) => [...n, { id, value }]);
    setDraft(null);
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="col py-3 flex items-center gap-2">
          <button type="button" onClick={onExit} aria-label="Back" className="h-10 pl-1 pr-2.5 rounded-xl bg-transparent border-0 text-slate-700 text-[14px] font-semibold flex items-center gap-1">
            <ChevronLeft size={20} aria-hidden />Back
          </button>
          <h1 className="m-0 text-[18px] font-bold tracking-[-0.2px]">My notes</h1>
        </div>
      </header>

      <main className="col-narrow py-6 flex flex-col gap-3">
        {draft !== null ? (
          <form className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a note…" aria-label="Note"
              className="min-h-[140px] resize-y rounded-xl border border-slate-300 p-3 text-[15px] text-slate-900 placeholder:text-slate-400" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDraft(null)} className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-slate-700 text-[14px] font-semibold">Cancel</button>
              <button type="submit" className="h-10 px-4 rounded-xl border-0 bg-slate-900 text-white text-[14px] font-semibold">Save</button>
            </div>
          </form>
        ) : (
          <button type="button" onClick={() => setDraft('')} className="self-start h-10 px-4 rounded-xl border-0 bg-slate-900 text-white text-[14px] font-semibold flex items-center gap-1.5">
            <Plus size={16} aria-hidden />New note
          </button>
        )}

        {notes.length === 0 && draft === null && (
          <div className="mt-10 flex flex-col items-center gap-2 text-center">
            <span className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center"><StickyNote size={24} strokeWidth={1.6} aria-hidden /></span>
            <div className="text-[16px] font-semibold text-slate-700">No notes yet</div>
            <div className="text-[14px] text-slate-500">Tap New note to write one.</div>
          </div>
        )}

        {[...notes].reverse().map((n) => (
          <div key={n.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 flex flex-col gap-1">
            <span className="text-[12px] text-slate-500">{new Date(n.value.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            <span className="text-[15px] whitespace-pre-wrap break-words">{n.value.text}</span>
          </div>
        ))}

        {DEMO && (
          <div className="mt-6 text-[11px] text-slate-500 text-center leading-normal p-2 border border-dashed border-slate-300 rounded-xl">
            Demo only (?demo=1): decoy code used. Silent alert: {alert === 'sent' ? 'sent' : alert === 'none' ? 'no trusted people saved in the real profile' : alert === 'failed' ? 'failed' : 'sending…'}
          </div>
        )}
      </main>
    </div>
  );
}
