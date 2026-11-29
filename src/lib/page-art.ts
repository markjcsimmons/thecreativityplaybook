/** One Bird Design character per chapter (the authors own them: src/data/rights.json). Working pairings, easy to change. */
export const CHARACTER_FOR: Record<string, string> = {
  intro: 'pink-thumbs-1',
  ch1: 'green-punk',
  ch2: 'orange-spotted',
  ch3: 'sky-blue-big',
  ch4: 'blue-robot',
  ch5: 'magenta-spiky',
  ch6: 'green-flower',
  ch7: 'orange-flame',
  ch8: 'pink-sunburst',
  ch9: 'green-robot',
  ch10: 'pink-pointy',
  ch11: 'green-teardrop',
  ch12: 'blue-flame',
  ch13: 'orange-mushroom',
};

/** Used where a page has no single chapter. */
export const FALLBACK_CHARACTER = 'orange-mushroom';

/**
 * Every page tied to a chapter opens with the colored header and that chapter's character. The
 * three hubs have no single chapter, so each names its own color and character here. Pages with
 * neither (home, quotes, the notebook, legal) keep a plain title.
 */
const HUBS: Record<string, { accent: string; character: string }> = {
  '/tools/': { accent: 'var(--ch-3)', character: 'blue-robot' },
  '/games/': { accent: 'var(--ch-12)', character: 'green-punk' },
  '/techniques/': { accent: 'var(--ch-7)', character: 'pink-sunburst' },
};

export function headerArtFor(path: string, chapterId: string | undefined): { accent?: string; character: string } | undefined {
  if (path === '/') return undefined;
  if (HUBS[path]) return HUBS[path];
  return chapterId ? { character: CHARACTER_FOR[chapterId] ?? FALLBACK_CHARACTER } : undefined;
}
