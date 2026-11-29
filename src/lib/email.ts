/**
 * Email service adapter (BRIEF §4). The ESP is MailerLite (Mark, 2026-11-29), used
 * when `MAILERLITE_API_KEY` is set; without it a stub stands in. The sign-up function
 * calls `getEmailProvider()`; API keys stay in server-side env vars and never reach
 * the browser. Double opt-in is the ESP's job: it is a setting in the MailerLite
 * account, which must be on.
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

/**
 * MailerLite's create-or-update call (developers.mailerlite.com/docs/subscribers.html). No
 * `status` is sent, so the account's double opt-in setting decides it, and someone who has
 * unsubscribed is not switched back on. `source` and `magnet` are kept only if the account has
 * custom fields with those keys. `MAILERLITE_GROUP_ID` optionally files sign-ups in a group.
 */
export function mailerLiteProvider(apiKey: string, groupId?: string, send: typeof fetch = fetch): EmailProvider {
  return {
    name: 'mailerlite',
    async subscribe(req) {
      if (!isValidEmail(req.email)) return { ok: false, error: 'invalid-email' };
      try {
        const res = await send('https://connect.mailerlite.com/api/subscribers', {
          method: 'POST',
          headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            email: req.email,
            fields: { ...(req.firstName ? { name: req.firstName } : {}), source: req.source, magnet: req.magnet },
            ...(groupId ? { groups: [groupId] } : {}),
          }),
        });
        if (res.status === 200 || res.status === 201) return { ok: true, pending: true };
        // The status only: the response can repeat the address, which does not belong in logs.
        console.error(`[email:mailerlite] refused with status ${res.status}`);
        return { ok: false, error: res.status === 422 ? 'invalid-email' : 'provider-error' };
      } catch {
        console.error('[email:mailerlite] could not be reached');
        return { ok: false, error: 'provider-error' };
      }
    },
  };
}

/** Refuses, so that a live site without a key never says "subscribed" and drops the address. */
const unconfigured: EmailProvider = {
  name: 'unconfigured',
  async subscribe() {
    console.error('[email] no MAILERLITE_API_KEY: sign-up refused');
    return { ok: false, error: 'not-configured' };
  },
};

export function getEmailProvider(env: Record<string, string | undefined> = {}): EmailProvider {
  if (env.MAILERLITE_API_KEY) return mailerLiteProvider(env.MAILERLITE_API_KEY, env.MAILERLITE_GROUP_ID);
  return env.VERCEL_ENV === 'production' ? unconfigured : stubProvider;
}
