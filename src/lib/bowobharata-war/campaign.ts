// The war campaign: the 18 days on one strip, and the save. Pure: the island owns localStorage, hands the raw string to
// parseSave and stores what `clear` returns. A save that is corrupt, of another version or out of range reads as a fresh one;
// a single best score that is not a score is dropped and the rest of the save kept.
import type { DayId } from './engine';

export type DayEntry = { n: number; kind: 'card' } | { n: number; kind: 'battle'; battle: DayId } | { n: number; kind: 'coming' };

const LAST_DAY = 18;
/** The days that are played, not told. */
const BATTLES: Readonly<Record<number, DayId>> = { 10: 'day10', 14: 'day14', 17: 'day17' };

/**
 * Day 18 stands for all three later battles (Bhima's, Yudhishthira's and the cavalry day), which this release does not
 * play: it is the one `coming` entry, and no day before it is.
 */
export const DAYS: readonly DayEntry[] = Array.from({ length: LAST_DAY }, (_, i): DayEntry => {
  const n = i + 1;
  const battle = BATTLES[n];
  if (battle) return { n, kind: 'battle', battle };
  return n === LAST_DAY ? { n, kind: 'coming' } : { n, kind: 'card' };
});

const BATTLE_IDS: readonly DayId[] = DAYS.flatMap((d) => (d.kind === 'battle' ? [d.battle] : []));

export interface WarSave {
  v: 1;
  /** -1 none, 0 the prologue, n day n. */
  cleared: number;
  best: Partial<Record<DayId, number>>;
}

export const SAVE_KEY = 'bowobharata-war';

export function freshSave(): WarSave {
  return { v: 1, cleared: -1, best: {} };
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isCleared = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= -1 && x <= LAST_DAY;
const isScore = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;

/** The save in a stored string, rebuilt from the fields it holds; a fresh save for anything else. Never throws. */
export function parseSave(raw: string | null): WarSave {
  if (typeof raw !== 'string') return freshSave();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return freshSave();
  }
  if (!isRecord(data) || data.v !== 1 || !isCleared(data.cleared) || !isRecord(data.best)) return freshSave();
  const best: WarSave['best'] = {};
  for (const day of BATTLE_IDS) {
    const score = data.best[day];
    if (score === undefined) continue;
    // A score that would not read back is dropped alone: the cleared days and the other scores stay.
    if (!isScore(score)) continue;
    best[day] = score;
  }
  return { v: 1, cleared: data.cleared, best };
}

/** The prologue is always open; a day opens once the day before it is cleared; a `coming` day never opens. */
export function isOpen(save: WarSave, n: number): boolean {
  if (n === 0) return true;
  const entry = DAYS[n - 1];
  return entry !== undefined && entry.kind !== 'coming' && save.cleared >= n - 1;
}

/**
 * The save after day `n` is cleared: `cleared` never goes back (replaying day 10 keeps what was cleared past it), and
 * `best` keeps the larger score. A score or day that would not read back, or a day off the strip, is left out.
 */
export function clear(save: WarSave, n: number, score?: number, day?: DayId): WarSave {
  const best = { ...save.best };
  if (day !== undefined && isScore(score)) best[day] = Math.max(best[day] ?? 0, score);
  return { v: 1, cleared: isCleared(n) ? Math.max(save.cleared, n) : save.cleared, best };
}
