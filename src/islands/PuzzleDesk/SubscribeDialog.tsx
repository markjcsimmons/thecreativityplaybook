import { useEffect, useRef, useState } from 'preact/hooks';
import { track } from '../../lib/analytics';

const SOURCE = 'page:/lateral-thinking/puzzles/';
const MAGNET = 'puzzles';

type Props = { open: boolean; onClose: () => void; onSubscribed: () => void };

/** The subscribe box behind "More". A native dialog, so focus and Escape behave. */
export default function SubscribeDialog({ open, onClose, onSubscribed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const submit = async (e: Event) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    setSending(true);
    setStatus('Sending…');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), source: SOURCE, magnet: MAGNET }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
      if (!res.ok || !data.ok) return setStatus("That didn't work. Check the address and try again.");
      track('email_signup', { source: SOURCE, magnet: MAGNET });
      form.reset();
      setStatus('');
      onSubscribed();
    } catch {
      setStatus("That didn't work. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <dialog ref={dialog} class="sticker fill m-auto w-[min(30rem,calc(100%-2rem))] p-5 text-ink backdrop:bg-black/60 sm:p-7" aria-labelledby="subscribe-h" onClose={onClose}>
      <h2 id="subscribe-h" class="!mt-0 !text-3xl">
        Get more puzzles
      </h2>
      <p class="mt-0">Leave your email and you can keep picking puzzles by level. We'll also email you when the book comes out.</p>
      <form class="grid gap-3" onSubmit={submit}>
        <div class="visually-hidden" aria-hidden="true">
          <label>
            Leave this empty <input type="text" name="company" tabIndex={-1} autocomplete="off" />
          </label>
        </div>
        <div class="grid gap-1">
          <label for="subscribe-email" class="font-bold">
            Email
          </label>
          <input id="subscribe-email" class="field" type="email" name="email" required autocomplete="email" inputmode="email" />
        </div>
        <div class="flex flex-wrap gap-3">
          <button type="submit" class="btn" disabled={sending}>
            Subscribe
          </button>
          <button type="button" class="btn btn-ghost" onClick={onClose}>
            Not now
          </button>
        </div>
        <p class="m-0" role="status" aria-live="polite">
          {status}
        </p>
      </form>
      <p class="mb-0 mt-3 text-sm">
        You'll get an email to confirm, and you can leave any time. <a class="underline" href="/privacy/">How we use your email</a>.
      </p>
    </dialog>
  );
}
