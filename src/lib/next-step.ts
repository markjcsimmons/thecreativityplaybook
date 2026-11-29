import type { Note } from './notebook';

/** The one thing to do next, from what is in the notebook. Used by the path strip and the home page. */
export type NextStep = { text: string; path: string; action: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function nextStep(notes: Note[]): NextStep {
  const fresh = notes.filter((n) => n.stage === 'new').length;
  const short = notes.filter((n) => n.stage === 'shortlisted').length;
  if (short > 0) return { text: `${plural(short, 'idea is', 'ideas are')} shortlisted. Launch one with Blast Off.`, path: '/games/blast-off/', action: 'Launch one' };
  if (fresh >= 3) return { text: `${fresh} ideas are waiting. Choose between them with Kill the Idea.`, path: '/games/kill-the-idea/', action: 'Choose between them' };
  if (notes.length > 0) return { text: 'Pile up more ideas with Idea Spaghetti, then choose between them.', path: '/games/idea-spaghetti/', action: 'Pile up more' };
  return { text: 'Make some ideas with a generator and save them to your notebook.', path: '/tools/', action: 'Pick a tool' };
}
