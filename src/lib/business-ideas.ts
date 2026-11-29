import ideas from '../data/idea-sets.json';
import biz from '../data/business-words.json';
import words from '../data/idea-words.json';
import { indefinite } from './idea-words';
import { newSeed, pick, rngFromSeed } from './prng';

/**
 * Business Idea Generator logic (BRIEF §8.2). Pure functions, so the server renders
 * the same example the island shows. The four cards (audience, problem, mechanism,
 * business model) are matched: a roll only combines an audience and a solution written
 * for the same problem, and a model that suits that solution (src/data/idea-sets.json).
 *
 * A card's seed is a short code for what it shows, so a shared link reproduces the roll
 * and a locked card can stay while the others change around it. A seed that is not a
 * code (the defaults, old links) just picks at random among what fits.
 */
export type Budget = 'any' | 'shoestring' | 'funded';
export type Channel = 'any' | 'online' | 'offline' | 'hybrid';
export type Team = 'any' | 'solo' | 'team';
export type Filters = { budget: Budget; channel: Channel; team: Team };
export type Preset = 'any' | 'startup' | 'app' | 'side-hustle';

export const PRESETS: { value: Preset; label: string; set: Filters }[] = [
  { value: 'any', label: 'Any', set: { budget: 'any', channel: 'any', team: 'any' } },
  { value: 'startup', label: 'Startup', set: { budget: 'funded', channel: 'any', team: 'team' } },
  { value: 'app', label: 'App', set: { budget: 'any', channel: 'online', team: 'any' } },
  { value: 'side-hustle', label: 'Side hustle', set: { budget: 'shoestring', channel: 'any', team: 'solo' } },
];

export const SLOT_LABELS = ['Audience', 'Problem', 'Mechanism', 'Business model'];
export const SEED_COUNT = 5; // four cards and the Scavenger prompt

type Solution = { mechanism: string; text: string; models: string[] };
type IdeaSet = { problem: string; hint: string; who: string; audiences: string[]; solutions: Solution[] };
export const IDEA_SETS: IdeaSet[] = ideas.sets;

const MASS = new Set(words.mass);
const withArticle = (noun: string) => (MASS.has(noun) ? noun : indefinite(noun));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const draw = <T,>(seed: string, key: string, pool: readonly T[]): T => pick(rngFromSeed(`${seed}:${key}`), pool);

export function modelsFor(f: Filters): string[] {
  return biz.models.filter((m) => (f.budget === 'any' || m.budget === 'any' || m.budget === f.budget) && (f.team === 'any' || m.team === 'any' || m.team === f.team)).map((m) => m.text);
}

export function mechanismsFor(f: Filters): string[] {
  return biz.mechanisms
    .filter((m) => f.channel === 'any' || (f.channel === 'hybrid' ? m.channel === 'both' : m.channel === 'both' || m.channel === f.channel))
    .map((m) => m.text);
}

/** The sets cut down to what the filters allow. No filter combination may leave nothing, but if one did, show everything. */
export function setsFor(f: Filters): IdeaSet[] {
  const mechanisms = new Set(mechanismsFor(f));
  const models = new Set(modelsFor(f));
  const kept = IDEA_SETS.map((set) => ({
    ...set,
    solutions: set.solutions
      .filter((s) => mechanisms.has(s.mechanism))
      .map((s) => ({ ...s, models: s.models.filter((m) => models.has(m)) }))
      .filter((s) => s.models.length > 0),
  })).filter((set) => set.solutions.length > 0);
  return kept.length ? kept : IDEA_SETS;
}

/** A short code for a card's content, in the characters a shared link may carry. */
function code(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
const solutionKey = (s: Solution) => `${s.mechanism}|${s.text}`;

type Combo = { set: IdeaSet; audience: string; solution: Solution; model: string };

/** What the four seeds show. The problem comes first, because it decides what the others can be. */
function resolve(seeds: string[], f: Filters): Combo {
  const sets = setsFor(f);
  const set = sets.find((s) => code(s.problem) === seeds[1]) ?? draw(seeds[1]!, 'p', sets);
  const audience = set.audiences.find((a) => code(a) === seeds[0]) ?? draw(seeds[0]!, 'a', set.audiences);
  const solution = set.solutions.find((s) => code(solutionKey(s)) === seeds[2]) ?? draw(seeds[2]!, 'm', set.solutions);
  const model = solution.models.find((m) => code(m) === seeds[3]) ?? draw(seeds[3]!, 'b', solution.models);
  return { set, audience, solution, model };
}

/**
 * The seeds for the next roll. Locked cards keep the word they show, and the rest are chosen
 * from what still fits them. `entropy` is only passed by tests.
 */
export function rerollSeeds(seeds: string[], locks: boolean[], f: Filters, entropy: string = newSeed()): string[] {
  const now = resolve(seeds, f);
  const [lockAudience, lockProblem, lockMechanism, lockModel] = locks;
  const options = setsFor(f).flatMap((set) => {
    if (lockProblem && set.problem !== now.set.problem) return [];
    const audiences = lockAudience ? set.audiences.filter((a) => a === now.audience) : set.audiences;
    const solutions = set.solutions
      .filter((s) => !lockMechanism || s.mechanism === now.solution.mechanism)
      .map((s) => ({ ...s, models: lockModel ? s.models.filter((m) => m === now.model) : s.models }))
      .filter((s) => s.models.length > 0);
    return audiences.length && solutions.length ? [{ set, audiences, solutions }] : [];
  });
  // Filters changed since a card was locked: nothing fits it any more, so roll everything.
  if (!options.length) return rerollSeeds(seeds, [], f, entropy);
  const rng = rngFromSeed(entropy);
  const same = (c: Combo) => c.set.problem === now.set.problem && c.audience === now.audience && c.solution.text === now.solution.text && c.model === now.model;
  let next = now;
  // Try again if the dice land on what is already showing.
  for (let i = 0; i < 20 && same(next); i++) {
    const o = pick(rng, options);
    const solution = pick(rng, o.solutions);
    next = { set: o.set, audience: pick(rng, o.audiences), solution, model: pick(rng, solution.models) };
  }
  return [code(next.audience), code(next.set.problem), code(solutionKey(next.solution)), code(next.model), seeds[4]!];
}

const PREPOSITION: Record<string, string> = {
  ...Object.fromEntries(['town', 'city', 'village', 'kitchen', 'garden', 'classroom', 'studio'].map((p) => [p, 'in'])),
  ...Object.fromEntries(['street', 'road', 'island', 'beach', 'mountain', 'bridge', 'roof', 'farm'].map((p) => [p, 'on'])),
  river: 'by',
};

const FRAMES = [
  (where: string) => `Spend ten minutes ${where} and write down every small frustration you notice. Pick the one that shows up most.`,
  (where: string) => `Next time you are ${where}, ask three people what annoys them most. Listen for the thing they have stopped noticing.`,
  (where: string) => `Look for something people ${where} work around, patch up or put up with. That workaround is an idea waiting.`,
];

export function scavengerPrompt(seed: string): string {
  const frame = pick(rngFromSeed(`${seed}:f`), FRAMES);
  const place = draw(seed, 'p', words.places);
  return frame(`${PREPOSITION[place] ?? 'at'} ${withArticle(place)}`);
}

export type Pitch = { slots: { label: string; value: string; hint?: string }[]; text: string; prompt: string };

/** The line under a model, so a bare word like "studio" says what it means here. */
export const modelHint = (model: string): string | undefined => (biz.hints.models as Record<string, string>)[model];
export const problemHint = (problem: string): string | undefined => IDEA_SETS.find((s) => s.problem === problem)?.hint;

export function rollPitch(seeds: string[], f: Filters): Pitch {
  const { set, audience, solution, model } = resolve(seeds, f);
  return {
    slots: [
      { label: SLOT_LABELS[0]!, value: audience },
      { label: SLOT_LABELS[1]!, value: set.problem, hint: set.hint },
      { label: SLOT_LABELS[2]!, value: solution.mechanism, hint: `${cap(solution.text)}.` },
      { label: SLOT_LABELS[3]!, value: model, hint: modelHint(model) },
    ],
    text: `For ${audience} who ${set.who}: ${solution.text}. Business model: ${model}.`,
    prompt: scavengerPrompt(seeds[4]!),
  };
}

/**
 * The worked example shown above the tool. It retells an exercise from the Connected chapter
 * (traffic congestion in Los Angeles, forced to connect with the random word "donation") and maps
 * the authors' bus-pass idea onto the four parts. Chosen on purpose, not rolled; every part is a
 * word the generator can deal. The five ideas in step 3 paraphrase the book's list; the mapping in step 4 and the closing question are ours. Mark reviews this copy.
 */
export const WORKED_EXAMPLE = {
  title: 'A worked example from the book',
  steps: [
    {
      heading: 'Start with a problem.',
      text: 'The authors chose traffic congestion in Los Angeles. They picked it because it is hard and many people have tried to fix it.',
    },
    {
      heading: 'Get a nudge from something unrelated.',
      text: 'They flicked through a dictionary and put a finger on a page. The word was "donation". It has nothing to do with traffic, and that is the point: a random word pushes you to look at the problem from a direction you would not choose.',
    },
    {
      heading: 'Force a connection.',
      text: 'Their first reaction was that "donation" was a hard one and they should pick again. Then they decided that would be cheating, so they made themselves come up with traffic ideas that relate to donating. A couple of minutes later they had these:',
      list: [
        'Drivers could be made to donate to charity every time they drive.',
        'People could be asked to donate their cars to charity and use other means of transport.',
        'There could be a donation drive to build a better form of transport.',
        'Companies could be encouraged to sponsor free bus passes for commuters.',
        'Employers could be asked to donate one day a week of employees\u2019 time to work that does not require them to travel.',
      ],
    },
    {
      heading: 'Sort one idea into four parts.',
      text: 'This is what the generator below does. Take the bus pass idea. Commuters are who it is for. Traffic is the problem. A card is the thing they hold. Charity is how it gets paid for: sponsors give the money, so riders do not pay. The word "donation" ended up as the fourth part.',
      cards: true,
    },
    {
      heading: 'Leave the hard question open.',
      text: 'Why would a company sponsor this instead of spending the money on something else? The book does not answer that, and a real idea would need an answer. The authors also say that none of these ideas is amazing. The random word got them past the first barrier of having no obvious connection, and that is all it is for.',
    },
  ],
  slots: [
    { label: SLOT_LABELS[0]!, value: 'commuters' },
    { label: SLOT_LABELS[1]!, value: 'traffic', hint: problemHint('traffic') },
    { label: SLOT_LABELS[2]!, value: 'card', hint: 'A card for free bus rides, paid for by sponsors.' },
    { label: SLOT_LABELS[3]!, value: 'charity', hint: modelHint('charity') },
  ],
  bridge:
    'The generator starts from the other end. It picks a problem and deals an audience, a solution and a business model that fit it, so your job is to test the idea: who would pay for it, and why? Roll your own below, then write your pitch.',
};
