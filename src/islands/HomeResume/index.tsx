import { useEffect, useState } from 'preact/hooks';
import { nextStep } from '../../lib/next-step';
import { getNotes, onNotebookChange, type Note } from '../../lib/notebook';

/** "Pick up where you left off". Shows nothing until this browser's notebook holds an idea. */
export default function HomeResume({ livePaths }: { livePaths: string[] }) {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    const refresh = () => setNotes(getNotes().filter((n) => n.kind !== 'problem'));
    refresh();
    return onNotebookChange(refresh);
  }, []);

  if (notes.length === 0) return null;

  const next = nextStep(notes);
  const recent = [...notes].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 3);

  return (
    <section class="not-prose sticker my-8 grid grid-cols-1 gap-3 p-5" aria-labelledby="resume-h">
      <h2 id="resume-h" class="!m-0 !text-3xl">
        Pick up where you left off
      </h2>
      <p class="m-0">
        Your notebook has {notes.length} {notes.length === 1 ? 'idea' : 'ideas'}. The latest:
      </p>
      <ul class="m-0 list-disc pl-6">
        {recent.map((n) => (
          <li class="break-words">{n.text}</li>
        ))}
      </ul>
      <p class="m-0 font-bold">{next.text}</p>
      <div class="flex flex-wrap items-center gap-4">
        {livePaths.includes(next.path) && (
          <a class="btn" href={next.path}>
            {next.action}
          </a>
        )}
        {livePaths.includes('/notebook/') && <a href="/notebook/">Open the notebook</a>}
      </div>
    </section>
  );
}
