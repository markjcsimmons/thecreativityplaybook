import words from '../data/idea-words.json';
import objectIdeas from '../data/object-ideas.json';
import { code } from './card-code';
import { newSeed, pick, rngFromSeed } from './prng';

/**
 * Random Idea Generator logic (BRIEF §8.1). Pure functions, so the server can
 * render the same example the island shows and tests can run without a browser.
 *
 * Every slot has its own short seed. The URL carries the slot seeds (`s=abc.def`)
 * and the locked slot numbers (`lock=0`), so a result is reproducible and a lock
 * simply keeps that slot's seed when the others re-roll.
 */
export type Mode = 'connect' | 'twist' | 'spaghetti';
export const MODES: Mode[] = ['connect', 'twist', 'spaghetti'];

const MASS = new Set(words.mass);

/** "an umbrella", but "a university": "uni" starts with a "y" sound. */
export const indefinite = (noun: string): string => (/^(?!uni)[aeiou]/i.test(noun) ? `an ${noun}` : `a ${noun}`);

/** "a library", "the internet", "coffee" (mass nouns take no article). */
export function withArticle(noun: string): string {
  if (noun === 'internet') return 'the internet';
  if (MASS.has(noun) || noun.startsWith('the ')) return noun;
  return indefinite(noun);
}

const industry = (x: string) => `the ${x} industry`;

/** Connect mode draws from anything you can hold, visit, switch on or run a business in. */
const THINGS: string[] = [
  ...new Set([...words.objects, ...words.places, ...words.technologies, ...words.industries.map(industry)]),
];

const TWISTS = objectIdeas.objects;

export type Slot = { label: string; value: string; phrase: string };

const draw = (seed: string, key: string, pool: readonly string[], not?: string): string => {
  const rng = rngFromSeed(`${seed}:${key}`);
  const options = not ? pool.filter((p) => p !== not) : pool;
  return pick(rng, options);
};

/** Twist mode's two cards: an object, and a constraint written for that object. */
function resolveTwist(seeds: string[]) {
  const item = TWISTS.find((o) => code(o.object) === seeds[0]) ?? pick(rngFromSeed(`${seeds[0]!}:o`), TWISTS);
  const twist = item.twists.find((t) => code(`${item.object}|${t}`) === seeds[1]) ?? pick(rngFromSeed(`${seeds[1]!}:c`), item.twists);
  return { object: item.object, twist };
}

export function rollSlots(mode: Exclude<Mode, 'spaghetti'>, seeds: string[]): Slot[] {
  if (mode === 'connect') {
    const a = draw(seeds[0]!, 'a', THINGS);
    const b = draw(seeds[1]!, 'b', THINGS, a);
    return [
      { label: 'Thing A', value: a, phrase: withArticle(a) },
      { label: 'Thing B', value: b, phrase: withArticle(b) },
    ];
  }
  const { object, twist } = resolveTwist(seeds);
  return [
    { label: 'Object', value: object, phrase: withArticle(object) },
    { label: 'Constraint', value: twist, phrase: twist },
  ];
}

/**
 * The seeds for the next roll, keeping locked cards. In Twist mode the cards depend on each
 * other, so a seed there is a code for what the card shows. `entropy` is only passed by tests.
 */
export function rerollSlots(mode: Exclude<Mode, 'spaghetti'>, seeds: string[], locks: boolean[], entropy: string = newSeed()): string[] {
  if (mode === 'connect') return seeds.map((s, i) => (locks[i] ? s : newSeed()));
  const rng = rngFromSeed(entropy);
  const now = resolveTwist(seeds);
  const options = TWISTS.flatMap((item) => {
    if (locks[0] && item.object !== now.object) return [];
    const twists = item.twists.filter((t) => !locks[1] || t === now.twist);
    return twists.length ? [{ object: item.object, twists }] : [];
  });
  let next = now;
  // Try again if the dice land on what is already showing.
  for (let i = 0; i < 20 && next.object === now.object && next.twist === now.twist; i++) {
    const o = pick(rng, options);
    next = { object: o.object, twist: pick(rng, o.twists) };
  }
  return [code(next.object), code(`${next.object}|${next.twist}`)];
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function sentence(mode: Exclude<Mode, 'spaghetti'>, slots: Slot[]): string {
  const [a, b] = slots as [Slot, Slot];
  return mode === 'connect' ? `${cap(a.phrase)} crossed with ${b.phrase}.` : `${cap(a.phrase)} ${b.phrase}.`;
}

export const QUESTION: Record<Exclude<Mode, 'spaghetti'>, string> = {
  connect: 'What would this be? Who would pay for it?',
  twist: 'What would it look like? Who would want it?',
};

/** Spaghetti mode deals one quick prompt at a time: one change to one everyday object. */
const CHANGES: string[] = objectIdeas.objects.flatMap((o) => o.changes.map((c) => c.text));
export const dealPrompt = (seed: string): string => `${pick(rngFromSeed(`${seed}:s`), CHANGES)}.`;

export const SPAGHETTI_SECONDS = 300;
export const SPAGHETTI_TARGET = 50;

/**
 * The worked example shown above the Random Idea Generator. It retells the "Behavioral Cut-Ups"
 * recipe the Connected chapter mentions (public speaking crossed with public transport gives a
 * speech on a bus) and then shows how Connect mode deals the same kind of pair. The book's example
 * is in steps 1 and 2; standing in a microphone for public speaking and a bus for public transport
 * so the generator could deal them is ours. Mark reviews this copy.
 */
const EXAMPLE_PAIR = ['microphone', 'bus'] as const;
export const WORKED_EXAMPLE = {
  title: 'A worked example from the book',
  steps: [
    {
      heading: 'Pick two things that have nothing to do with each other.',
      text: 'The Connected chapter points to a recipe called Behavioral Cut-Ups, from a manual called Recipes for Disaster. You take two unrelated behaviors that are both socially acceptable, such as public speaking and public transport.',
    },
    {
      heading: 'Put them together and see what you get.',
      text: 'Public speaking crossed with public transport gives you a speech on a bus. Neither part is new, but the combination is, and a combination that new makes you ask questions you would not have asked about either one alone.',
    },
    {
      heading: 'Why it works.',
      text: 'The chapter describes creativity as the art of putting unconnected things together to make something completely new. Its advice is to add a degree of chance, because a random pairing gets there before your inner critic says it will not work.',
    },
    {
      heading: 'See what the generator does.',
      text: 'Connect mode deals you a pair like this. Here a microphone stands in for public speaking and a bus for public transport:',
      cards: true,
      result: sentence('connect', EXAMPLE_PAIR.map((value, i) => ({ label: `Thing ${'AB'[i]}`, value, phrase: withArticle(value) }))),
    },
    {
      heading: 'Then do the thinking.',
      text: 'The tool deals the pair and nothing else. The book does not say whether anyone would pay for a speech on a bus, and the question under the result is the one to answer: what would this be, and who would pay for it? Twist and Spaghetti, the other two modes, are explained further down.',
    },
  ],
  slots: EXAMPLE_PAIR.map((value, i) => ({ label: `Thing ${'AB'[i]}`, value })),
  bridge: 'Press Roll to deal your own pair, then work out what it could be.',
};
