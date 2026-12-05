// Learn game progress rules. Progress is `completedLevels: number[]`, kept on the device (not sensitive).
import { LEVELS } from '../../lib/content.ts';

export const ALL_LEVELS = LEVELS.map((_, i) => i + 1);

/** Level n opens only when every level before it is complete. */
export const canOpenLevel = (completed: number[], n: number) =>
  n >= 1 && n <= ALL_LEVELS.length && ALL_LEVELS.slice(0, n - 1).every((k) => completed.includes(k));

/** The certificate needs every level, 1 to 5. */
export const hasCertificate = (completed: number[]) => ALL_LEVELS.every((k) => completed.includes(k));

/** Sorted, de-duplicated, only real level numbers. */
export const normaliseLevels = (list: unknown): number[] =>
  Array.isArray(list) ? ALL_LEVELS.filter((n) => list.includes(n)) : [];
