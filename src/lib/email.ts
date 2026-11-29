/**
 * Email service adapter (BRIEF §4). The ESP is Kit (Mark, 2026-11-29: its free plan holds far
 * more people than MailerLite's), used when `KIT_API_KEY` is set; without it a stub stands in.
 * The sign-up function calls `getEmailProvider()`; API keys stay in server-side env vars and
 * never reach the browser. Double opt-in is Kit's job: each sign-up is added to a Kit form whose
 * confirmation email must be on (and, for a file, set to deliver it).
 */
export type SubscribeRequest = {
  email: string;
  firstName?: string;
  /** Where the sign-up happened, e.g. "tool:random-idea-generator" or "page:/book/". */
  source: string;
  /** Which lead magnet or list, e.g. "launch-alert". */
  magnet: string;
};

export type SubscribeResult = { ok: true; pending: true } | { ok: false; error: string };

export interface EmailProvider {
  readonly name: string;
  subscribe(req: SubscribeRequest): Promise<SubscribeResult>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isValidEmail = (s: string) => s.length <= 254 && EMAIL_RE.test(s);

/** Accepts every valid request and stores nothing. For local development and previews. */
export const stubProvider: EmailProvider = {
  name: 'stub',
  async subscribe(req) {
    if (!isValidEmail(req.email)) return { ok: false, error: 'invalid-email' };
    console.log(`[email:stub] pending double opt-in: source=${req.source} magnet=${req.magnet}`);
    return { ok: true, pending: true };
  },
};

type Env = Record<string, string | undefined>;

/** The environment variable holding the Kit form for each thing a visitor can ask for. */
const FORM_VARIABLES: Record<string, string> = {
  puzzles: 'KIT_FORM_PUZZLES',
  'template-bundle': 'KIT_FORM_TEMPLATES',
  'launch-alert': 'KIT_FORM_LAUNCH',
};

const SITE = 'https://thecreativityplaybook.com';

/** Where the sign-up happened, as the address Kit records against it. */
const referrer = (source: string) => (source.startsWith('page:/') ? `${SITE}${source.slice(5)}` : `${SITE}/?source=${encodeURIComponent(source)}`);

/**
 * Two calls (developers.kit.com, API v4): create the person, then add them to the form for what
 * they asked for, which is what sends the confirmation email. A new person starts `inactive`, so
 * they are not on the list until they confirm; creating someone who already exists leaves their
 * state alone.
 */
export function kitProvider(apiKey: string, env: Env = {}, send: typeof fetch = fetch): EmailProvider {
  const post = (path: string, body: unknown) =>
    send(`https://api.kit.com/v4${path}`, {
      method: 'POST',
      headers: { 'X-Kit-Api-Key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    });
  // The step and status only: a response can repeat the address, which does not belong in logs.
  const refused = (step: string, status: number) => console.error(`[email:kit] ${step} refused with status ${status}`);

  return {
    name: 'kit',
    async subscribe(req) {
      if (!isValidEmail(req.email)) return { ok: false, error: 'invalid-email' };
      const variable = FORM_VARIABLES[req.magnet];
      const formId = (variable && env[variable]) || undefined;
      // No form means no confirmation email, so nothing the visitor was promised would arrive.
      if (!formId) {
        console.error(`[email:kit] no ${variable ?? 'form for this sign-up'} set: sign-up refused`);
        return { ok: false, error: 'not-configured' };
      }
      try {
        const created = await post('/subscribers', { email_address: req.email, state: 'inactive', ...(req.firstName ? { first_name: req.firstName } : {}) });
        if (!created.ok) {
          refused('creating the subscriber', created.status);
          return { ok: false, error: created.status === 422 ? 'invalid-email' : 'provider-error' };
        }
        const added = await post(`/forms/${encodeURIComponent(formId)}/subscribers`, { email_address: req.email, referrer: referrer(req.source) });
        if (!added.ok) {
          refused('adding to the form', added.status);
          return { ok: false, error: 'provider-error' };
        }
        return { ok: true, pending: true };
      } catch {
        console.error('[email:kit] could not be reached');
        return { ok: false, error: 'provider-error' };
      }
    },
  };
}

/** Refuses, so that a live site without a key never says "subscribed" and drops the address. */
const unconfigured: EmailProvider = {
  name: 'unconfigured',
  async subscribe() {
    console.error('[email] no KIT_API_KEY: sign-up refused');
    return { ok: false, error: 'not-configured' };
  },
};

export function getEmailProvider(env: Env = {}): EmailProvider {
  if (env.KIT_API_KEY) return kitProvider(env.KIT_API_KEY, env);
  return env.VERCEL_ENV === 'production' ? unconfigured : stubProvider;
}
