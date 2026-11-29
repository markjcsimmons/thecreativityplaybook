import type { Puzzle } from './schemas';

/**
 * The puzzles page's puzzle of the day and "one more" picker. Pure logic plus one small
 * localStorage record, so the page can tell which puzzles this browser has already seen.
 * Only the puzzles that are not listed on the page (`public: false`) are dealt here.
 */
export type Level = 1 | 2 | 3;
export const LEVELS: { value: Level; label: string }[] = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Medium' },
  { value: 3, label: 'Hard' },
];

export type DeskState = {
  /** The local calendar day `extra` belongs to. */
  day: number;
  /** The extra puzzle on screen today, if one has been picked. */
  extra: string | null;
  seen: string[];
  subscribed: boolean;
};

export const STORAGE_KEY = 'cp:puzzles:v1';
export const EMPTY: DeskState = { day: 0, extra: null, seen: [], subscribed: false };

export const localDay = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);

/** The file is grouped by level, so take one of each in turn: no week of nothing but easy ones. */
function takeTurns(vault: Puzzle[]): Puzzle[] {
  const piles = LEVELS.map((l) => vault.filter((p) => p.difficulty === l.value));
  const out: Puzzle[] = [];
  for (let i = 0; out.length < vault.length; i++) for (const pile of piles) if (pile[i]) out.push(pile[i]!);
  return out;
}

export function dailyPuzzle(vault: Puzzle[], day: number): Puzzle {
  const order = takeTurns(vault);
  return order[day % order.length]!;
}

/**
 * The next puzzle at a level that this browser has not seen, never today's. A subscriber who has
 * seen them all gets nothing; a visitor with one extra a day gets an old one back instead.
 */
export function nextPuzzle(vault: Puzzle[], level: Level, state: DeskState, day: number): Puzzle | undefined {
  const daily = dailyPuzzle(vault, day).id;
  const pile = vault.filter((p) => p.difficulty === level && p.id !== daily);
  return pile.find((p) => !state.seen.includes(p.id)) ?? (state.subscribed ? undefined : pile[day % pile.length]);
}

/** Reads the record, dropping yesterday's extra. Storage can be blocked or hold anything. */
export function readState(day: number): DeskState {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<DeskState> | null;
    if (!raw) return { ...EMPTY, day };
    return {
      day,
      extra: raw.day === day && typeof raw.extra === 'string' ? raw.extra : null,
      seen: Array.isArray(raw.seen) ? raw.seen.filter((x): x is string => typeof x === 'string') : [],
      subscribed: raw.subscribed === true,
    };
  } catch {
    return { ...EMPTY, day };
  }
}

export function writeState(state: DeskState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private windows and full storage: the page still works until it is closed */
  }
}
