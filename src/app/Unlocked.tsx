import type { Unlocked as UnlockedKeys } from '../lib/db.ts';
import { AppShell } from './AppShell.tsx';
import { SessionProvider } from './session.tsx';

/** Everything behind the secret code. Loaded only after unlock, so the weather page stays light. */
export default function Unlocked({ unlocked, onExit }: { unlocked: UnlockedKeys; onExit: () => void }) {
  return (
    <SessionProvider unlocked={unlocked}>
      <AppShell onExit={onExit} />
    </SessionProvider>
  );
}
