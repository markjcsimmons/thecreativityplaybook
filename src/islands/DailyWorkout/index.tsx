import { useEffect, useRef, useState } from 'preact/hooks';
import { track } from '../../lib/analytics';
import { QUESTION, rollSlots, sentence } from '../../lib/idea-words';
import { clock } from '../../lib/tool-client';
import SaveToNotebook from '../shared/SaveToNotebook';
import { useCountdown } from '../shared/useCountdown';

const SECONDS = 120;
const TOOL = 'daily-workout';

/** One prompt per local calendar day, from the Random Idea Generator's word lists. */
function promptFor(day: number) {
  const mode = day % 2 === 0 ? ('connect' as const) : ('twist' as const);
  return { text: sentence(mode, rollSlots(mode, [`day${day}a`, `day${day}b`])), question: QUESTION[mode] };
}

const NO_SCRIPT = `<p><strong>The daily prompt needs JavaScript.</strong> For example: ${promptFor(0).text} ${promptFor(0).question}</p>`;

const today = () => {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
};

export default function DailyWorkout() {
  // Null until the browser knows today's date: the static page cannot.
  const [prompt, setPrompt] = useState<ReturnType<typeof promptFor> | null>(null);
  const [ideas, setIdeas] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [announce, setAnnounce] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const timer = useCountdown(SECONDS, () => setAnnounce('Time is up. Save the ideas worth keeping.'));
  const started = timer.running || timer.left < SECONDS;

  useEffect(() => setPrompt(promptFor(today())), []);

  const start = () => {
    timer.start();
    track('tool_generate', { tool: TOOL });
    input.current?.focus();
  };

  const add = (e: Event) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (ideas.includes(text)) return setAnnounce('Already on your list.');
    setIdeas([...ideas, text]);
    setDraft('');
    setAnnounce(`Added. ${ideas.length + 1} so far.`);
  };

  return (
    <section class="not-prose sticker my-8 overflow-hidden" aria-labelledby="workout-h" style="--accent: var(--ch-2)">
      <div class="fill flex items-center justify-between gap-3 px-5 py-3">
        <h2 id="workout-h" class="!m-0 !text-3xl">
          Today's workout
        </h2>
        <span class="char-badge" style="--size: 64px" aria-hidden="true">
          <img src="/art/characters/orange-spotted.svg" alt="" />
        </span>
      </div>
      <div class="grid grid-cols-1 gap-4 p-5">
        <p class="m-0">A new prompt every day, and two minutes to get as many ideas out of it as you can.</p>
        {/* Set as raw HTML: with scripts on, the browser reads noscript content as text, which breaks hydration. */}
        <noscript dangerouslySetInnerHTML={{ __html: NO_SCRIPT }} />
        {prompt && (
          <>
            <p class="m-0 font-slab text-2xl font-bold leading-snug">{prompt.text}</p>
            <p class="m-0">{prompt.question}</p>
            <div class="flex flex-wrap items-center gap-3">
              {started ? (
                <p class="m-0 font-display text-4xl leading-none" role="timer">
                  {timer.running ? clock(timer.left) : 'Time!'}
                </p>
              ) : (
                <button type="button" class="btn" onClick={start}>
                  Start 2 minutes
                </button>
              )}
            </div>
            <form class="flex gap-2" onSubmit={add}>
              <label class="visually-hidden" for="workout-idea">
                Your idea
              </label>
              <input ref={input} id="workout-idea" class="field min-w-0 flex-1" type="text" value={draft} placeholder="Type an idea" autocomplete="off" onInput={(e) => setDraft((e.target as HTMLInputElement).value)} />
              <button type="submit" class="btn btn-ghost">
                Add
              </button>
            </form>
            {ideas.length > 0 && (
              <>
                <ol class="m-0 list-decimal pl-6">
                  {ideas.map((idea) => (
                    <li>{idea}</li>
                  ))}
                </ol>
                <div class="flex flex-wrap gap-3">
                  <SaveToNotebook source={TOOL} items={ideas.map((text) => ({ text, note: `Daily workout prompt: ${prompt.text}` }))} />
                </div>
              </>
            )}
          </>
        )}
        <p class="visually-hidden" role="status" aria-live="polite">
          {announce}
        </p>
      </div>
    </section>
  );
}
