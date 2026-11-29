import data from '../data/object-ideas.json';
import { code } from './card-code';
import { newSeed, pick, rngFromSeed } from './prng';

/**
 * Product Idea Generator logic (BRIEF §8.3). An everyday object, a change to make to it and a
 * user. The three are matched: each change was written for its object, and the user is one who
 * could want any of that object's changes (src/data/object-ideas.json). The verbs are the book's
 * own (idea-words.json); they work like the SCAMPER prompts but SCAMPER itself is not in the
 * book, so it is not named here.
 *
 * A card's seed is a short code for what it shows, so a shared link reproduces the roll and a
 * locked card can stay while the others change around it. A seed that is not a code (the
 * defaults, old links) just picks at random among what fits.
 */
export const SLOT_LABELS = ['Object', 'Verb', 'User'];
export const SEED_COUNT = 3;

export type Change = { verb: string; text: string };
export type ObjectIdeas = { object: string; users: string[]; changes: Change[]; twists: string[] };
export const OBJECT_IDEAS: ObjectIdeas[] = data.objects;

const draw = <T,>(seed: string, key: string, pool: readonly T[]): T => pick(rngFromSeed(`${seed}:${key}`), pool);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const changeKey = (item: ObjectIdeas, change: Change) => `${item.object}|${change.text}`;

type Combo = { item: ObjectIdeas; change: Change; user: string };

/** What the three seeds show. The object comes first, because it decides what the others can be. */
function resolve(seeds: string[]): Combo {
  const item = OBJECT_IDEAS.find((o) => code(o.object) === seeds[0]) ?? draw(seeds[0]!, 'o', OBJECT_IDEAS);
  const change = item.changes.find((c) => code(changeKey(item, c)) === seeds[1]) ?? draw(seeds[1]!, 'v', item.changes);
  const user = item.users.find((u) => code(u) === seeds[2]) ?? draw(seeds[2]!, 'u', item.users);
  return { item, change, user };
}

/** The one-line prompt for a change and a user. */
export const promptText = (change: string, user: string): string => `${change}, for ${user}.`;

/**
 * The seeds for the next roll. Locked cards keep the word they show, and the rest are chosen
 * from what still fits them. `entropy` is only passed by tests.
 */
export function rerollSeeds(seeds: string[], locks: boolean[], entropy: string = newSeed()): string[] {
  const now = resolve(seeds);
  const [lockObject, lockVerb, lockUser] = locks;
  const options = OBJECT_IDEAS.flatMap((item) => {
    if (lockObject && item.object !== now.item.object) return [];
    const changes = item.changes.filter((c) => !lockVerb || c.verb === now.change.verb);
    const users = item.users.filter((u) => !lockUser || u === now.user);
    return changes.length && users.length ? [{ item, changes, users }] : [];
  });
  const rng = rngFromSeed(entropy);
  const same = (c: Combo) => c.change.text === now.change.text && c.user === now.user;
  let next = now;
  // Try again if the dice land on what is already showing.
  for (let i = 0; i < 20 && same(next); i++) {
    const o = pick(rng, options);
    next = { item: o.item, change: pick(rng, o.changes), user: pick(rng, o.users) };
  }
  return [code(next.item.object), code(changeKey(next.item, next.change)), code(next.user)];
}

export function rollProduct(seeds: string[]) {
  const { item, change, user } = resolve(seeds);
  return {
    slots: [
      { label: SLOT_LABELS[0]!, value: item.object },
      { label: SLOT_LABELS[1]!, value: change.verb, hint: `${cap(change.text)}.` },
      { label: SLOT_LABELS[2]!, value: user },
    ],
    text: promptText(change.text, user),
  };
}

/**
 * The worked example shown above the tool. It retells the umbrella story from the Scavengers chapter
 * (the steel-ribbed umbrella, its bugs, and the Dutch company SENZ, whose lopsided umbrella swapped
 * the round canopy for an asymmetrical one) and then shows the prompt the generator would give for
 * it. Text only: the SENZ photo stays blocked (src/data/rights.json). The facts in steps 1 to 3 are
 * the book's; the mapping onto object, verb and user (and the choice of "commuters") is ours.
 * Mark reviews this copy.
 */
const EXAMPLE_PARTS = { object: 'umbrella', verb: 'swap', user: 'commuters' };
const EXAMPLE_CHANGE = OBJECT_IDEAS.find((o) => o.object === EXAMPLE_PARTS.object)!.changes.find((c) => c.verb === EXAMPLE_PARTS.verb)!.text;
export const WORKED_EXAMPLE = {
  title: 'A worked example from the book',
  steps: [
    {
      heading: 'Start with an ordinary object.',
      text: 'The Scavengers chapter picks the umbrella. The steel-ribbed kind was invented by Samuel Fox in 1852, and umbrellas of one sort or another go back thousands of years. It is a product nobody thinks about, which makes it a good place to look.',
    },
    {
      heading: 'Ask what is wrong with it.',
      text: 'The chapter calls this a bug list: the things that irritate you about a product. For the umbrella, the book lists that it is prone to blow inside out, to break, and to poke someone in the eye.',
    },
    {
      heading: 'Change one part.',
      text: 'A Dutch company, SENZ, swapped the round shape for a lopsided one that works with the wind instead of against it, and added "eye-savers" to protect people nearby. The book says it went on sale in 2007 and sold 10,000 in the first nine days. The designers also considered stranger ideas, such as magnetic fields, but kept it close enough to a normal umbrella that people would accept it. Their first prototypes came from ripping apart old umbrellas and using a grandmother\u2019s sewing machine.',
    },
    {
      heading: 'Turn it into a prompt.',
      text: 'The generator gives you the same three pieces. The object is the thing, the verb is the kind of change, and the user is the person you picture using it. Here they are for this story, with the prompt they make:',
      cards: true,
      result: promptText(EXAMPLE_CHANGE, EXAMPLE_PARTS.user),
    },
    {
      heading: 'Do the rest yourself.',
      text: 'A prompt is not an invention. SENZ did the real work by listing what bugs people and by building prototypes. The generator gives you the push without the bug list, so when you roll, ask what bugs your user about the object, and let the verb suggest what to change.',
    },
  ],
  slots: [
    { label: SLOT_LABELS[0]!, value: EXAMPLE_PARTS.object },
    { label: SLOT_LABELS[1]!, value: EXAMPLE_PARTS.verb, hint: `${EXAMPLE_CHANGE}.` },
    { label: SLOT_LABELS[2]!, value: EXAMPLE_PARTS.user },
  ],
  bridge: 'The book gets to an idea from a list of bugs. This tool gets you started from the other end: it deals an object, a change to make to it and someone to make it for. Roll your own below.',
};

export const QUESTION = 'How would it work? Why would they want it?';
