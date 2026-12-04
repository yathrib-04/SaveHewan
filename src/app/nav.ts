import { createContext, useContext } from 'react';

export type ScreenName = 'home' | 'help' | 'sos' | 'people' | 'finder' | 'hewan' | 'safe' | 'story' | 'proof' | 'share' | 'checkin' | 'learn' | 'setup';

export interface Nav {
  screen: ScreenName;
  go: (s: ScreenName) => void;
  back: () => void;
  home: () => void;
  exit: () => void;
  openCall: (num: '991' | '7711') => void;
  /** A screen can take over the Back button (return true if it handled it). */
  setBackOverride: (fn: (() => boolean) | null) => void;
  /** Keep auto-lock from firing while the system file / camera picker hides the page. */
  suspendHideLock: () => void;
}

export const NavContext = createContext<Nav | null>(null);
export function useNav(): Nav {
  const n = useContext(NavContext);
  if (!n) throw new Error('no nav');
  return n;
}
