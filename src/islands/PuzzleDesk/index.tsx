import { useEffect, useRef, useState } from 'preact/hooks';
import puzzles from '../../data/puzzles.json';
import { track } from '../../lib/analytics';
import { dailyPuzzle, LEVELS, localDay, nextPuzzle, readState, writeState, type DeskState, type Level } from '../../lib/puzzle-desk';
import type { Puzzle } from '../../lib/schemas';
import SubscribeDialog from './SubscribeDialog';

const VAULT = (puzzles as Puzzle[]).filter((p) => !p.public);
const TOOL = 'puzzle-desk';

// Without scripts nothing will fill the space held below, so it is given back.
const NO_SCRIPT = '<style>.puzzle-desk{min-height:0!important}</style><p><strong>The puzzle of the day needs JavaScript.</strong> The puzzles listed below work without it.</p>';

/**
 * The puzzles arrive after the page is drawn, so their space is held from the start and nothing
 * below jumps (Lighthouse's layout shift limit, checked in CI). The heights are the tallest of
 * the first view at each screen width (1rem is 18px here); re-measure if puzzles get much longer.
 */
const HOLD = 'min-h-[52rem] min-[360px]:min-h-[48rem] min-[400px]:min-h-[45rem] sm:min-h-[36rem]';

const levelName = (level: Level) => LEVELS.find((l) => l.value === level)!.label;

function Card({ puzzle }: { puzzle: Puzzle }) {
  const reveal = (kind: 'hint' | 'answer') => (e: Event) => {
    if ((e.target as HTMLDetailsElement).open) track('puzzle_reveal', { puzzle_id: puzzle.id, hint_or_answer: kind });
  };
  return (
    <article class="grid gap-3">
      <p class="eyebrow m-0">{levelName(puzzle.difficulty)}</p>
      <h3 class="!m-0">{puzzle.title}</h3>
      <p class="m-0">{puzzle.setup}</p>
      <details onToggle={reveal('hint')}>
        <summary class="cursor-pointer font-slab font-bold">Need a hint?</summary>
        <ol class="mb-0 mt-2 list-decimal pl-6">
          {puzzle.hints.map((h) => (
            <li>{h}</li>
          ))}
        </ol>
      </details>
      <details onToggle={reveal('answer')}>
        <summary class="cursor-pointer font-slab font-bold">Show the answer</summary>
        <p class="mb-0 mt-2">{puzzle.answer}</p>
        <p class="mb-0 mt-2 text-muted">
          <strong>The thinking move:</strong> {puzzle.thinkingMove}
        </p>
      </details>
    </article>
  );
}

export default function PuzzleDesk({ signupOpen = false }: { signupOpen?: boolean }) {
  // Null until the browser knows today's date and what it has seen: the static page cannot.
  const [state, setState] = useState<DeskState | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const extraBox = useRef<HTMLDivElement>(null);
  const picked = useRef(false);

  const save = (next: DeskState) => {
    writeState(next);
    setState(next);
  };

  useEffect(() => {
    const day = localDay();
    const found = readState(day);
    const daily = dailyPuzzle(VAULT, day).id;
    save(found.seen.includes(daily) ? found : { ...found, seen: [...found.seen, daily] });
  }, []);

  // Bring a newly picked puzzle into view and to a screen reader's attention.
  useEffect(() => {
    if (picked.current) extraBox.current?.focus();
    picked.current = false;
  }, [state?.extra]);

  const daily = state && dailyPuzzle(VAULT, state.day);
  const extra = state?.extra ? VAULT.find((p) => p.id === state.extra) : undefined;
  // Everyone gets one extra a day; "More" opens the choice again for subscribers.
  const showLevels = state && (!extra || (state.subscribed && choosing));

  const pick = (level: Level) => {
    if (!state) return;
    const next = nextPuzzle(VAULT, level, state, state.day);
    if (!next) return setMessage(`You've seen all the ${levelName(level).toLowerCase()} puzzles. Try another level.`);
    setMessage('');
    setChoosing(false);
    picked.current = true;
    track('tool_generate', { tool: TOOL });
    save({ ...state, extra: next.id, seen: state.seen.includes(next.id) ? state.seen : [...state.seen, next.id] });
  };

  const more = () => {
    if (!state) return;
    setMessage('');
    if (state.subscribed) setChoosing(true);
    else setAsking(true);
  };

  const subscribed = () => {
    if (!state) return;
    save({ ...state, subscribed: true });
    setAsking(false);
    setChoosing(true);
    setMessage('Thanks. Check your inbox to confirm your email, then pick your next puzzle.');
  };

  return (
    <div class={`puzzle-desk not-prose my-8 grid grid-cols-1 content-start gap-6 ${HOLD}`}>
      {/* Set as raw HTML: with scripts on, the browser reads noscript content as text, which breaks hydration. */}
      <noscript dangerouslySetInnerHTML={{ __html: NO_SCRIPT }} />

      {daily && (
        <section class="sticker overflow-hidden" aria-labelledby="daily-h" style="--accent: var(--ch-1)">
          <div class="fill px-5 py-3">
            <h2 id="daily-h" class="!m-0 !text-3xl">
              Puzzle of the day
            </h2>
          </div>
          <div class="p-5">
            <Card key={daily.id} puzzle={daily} />
          </div>
        </section>
      )}

      {state && (
        <section class="sticker grid grid-cols-1 gap-4 p-5" aria-labelledby="extra-h">
          <h2 id="extra-h" class="!m-0 !text-3xl">
            Want another?
          </h2>
          {extra && (
            <div ref={extraBox} tabIndex={-1} class="grid grid-cols-1 gap-4">
              <Card key={extra.id} puzzle={extra} />
            </div>
          )}
          {showLevels && (
            <>
              <p class="m-0">{state.subscribed ? 'Pick a level.' : 'Pick a level for one more puzzle today.'}</p>
              <div class="flex flex-wrap gap-3" role="group" aria-label="Difficulty">
                {LEVELS.map((l) => (
                  <button type="button" class="btn" onClick={() => pick(l.value)}>
                    {l.label}
                  </button>
                ))}
              </div>
            </>
          )}
          {!showLevels && (state.subscribed || signupOpen) && (
            <div class="flex flex-wrap gap-3">
              <button type="button" class="btn" aria-haspopup={state.subscribed ? undefined : 'dialog'} onClick={more}>
                More
              </button>
            </div>
          )}
          {!showLevels && !state.subscribed && !signupOpen && <p class="m-0">That's your extra puzzle for today. There's a new puzzle of the day tomorrow.</p>}
          <p class="m-0" role="status" aria-live="polite">
            {message}
          </p>
        </section>
      )}

      {signupOpen && <SubscribeDialog open={asking} onClose={() => setAsking(false)} onSubscribed={subscribed} />}
    </div>
  );
}
