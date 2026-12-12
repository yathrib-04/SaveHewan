import { createContext, useContext } from 'react';
import type { ServiceType } from '../lib/sampleData.ts';
import type { TopicKey } from '../lib/content.ts';

export type ScreenName = 'home' | 'help' | 'sos' | 'people' | 'finder' | 'hewan' | 'safe' | 'story' | 'proof' | 'share' | 'checkin' | 'learn' | 'setup';

/** Optional details for the next screen, e.g. which need Find a safe place opens with. */
export interface NavParams { need?: ServiceType; topic?: TopicKey }

export interface Nav {
  screen: ScreenName;
  params: NavParams;
  go: (s: ScreenName, params?: NavParams) => void;
  back: () => void;
  home: () => void;
  exit: () => void;
  /** 991, 7711, or the `tel` of a verified service (content.ts VERIFIED_SERVICES). */
  openCall: (num: string) => void;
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
