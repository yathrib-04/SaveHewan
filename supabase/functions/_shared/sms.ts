// Pluggable SMS provider for alerts the server must send by itself (decoy code, safety timer, USSD).
// "mock" logs a MASKED number and never the message body. "textbee" sends a real SMS through an Android
// phone with an Ethiopian SIM running the textbee app (https://textbee.dev). An Ethiopian aggregator
// (for example AfroMessage) can be added here with the same interface once its API is confirmed.
// Browser-safe: no Deno here. Edge Functions pass their settings in through `env`.
export interface SmsProvider { name: string; send(to: string, body: string): Promise<{ ok: boolean }> }

export function maskPhone(p: string): string {
  const d = p.replace(/\D/g, '');
  if (d.length < 4) return '••••';
  return '+' + d.slice(0, 3) + '•'.repeat(Math.max(0, d.length - 5)) + d.slice(-2);
}

export function validPhone(p: unknown): p is string {
  return typeof p === 'string' && /^\+?\d[\d\s-]{6,16}\d$/.test(p.trim());
}

/**
 * International format for an SMS gateway. Ethiopian numbers are often typed the local way
 * (09…, 07…, or 9 digits), so those become +251…; numbers that already have a country code are kept.
 */
export function toInternational(p: string): string {
  const d = p.trim().replace(/[\s-]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('00')) return '+' + d.slice(2);
  if (d.startsWith('251') && d.length === 12) return '+' + d;
  if (/^0[79]\d{8}$/.test(d)) return '+251' + d.slice(1);
  if (/^[79]\d{8}$/.test(d)) return '+251' + d;
  return '+' + d;
}

export const mockProvider: SmsProvider = {
  name: 'mock',
  async send(to: string, body: string) {
    console.info(`[sms:mock] to=${maskPhone(to)} chars=${body.length}`);
    return { ok: true };
  },
};

const TEXTBEE_URL = 'https://api.textbee.dev/api/v1/gateway/send-sms';

/**
 * textbee: our server asks the textbee service to send, and the Android phone running the textbee app sends
 * a normal SMS from its SIM. Accepted is not yet delivered: the phone must be on and online.
 * Logs only a masked number and the HTTP status, never the message.
 */
export function textbeeProvider(apiKey: string, deviceId?: string, fetchFn: typeof fetch = fetch): SmsProvider {
  return {
    name: 'textbee',
    async send(to: string, body: string) {
      try {
        const r = await fetchFn(TEXTBEE_URL, {
          method: 'POST',
          headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipients: [toInternational(to)], message: body, ...(deviceId ? { deviceId } : {}) }),
        });
        const j = (await r.json().catch(() => null)) as { data?: { success?: boolean } } | null;
        const ok = r.ok && j?.data?.success !== false;
        console.info(`[sms:textbee] to=${maskPhone(to)} status=${r.status} ok=${ok}`);
        return { ok };
      } catch {
        console.info(`[sms:textbee] to=${maskPhone(to)} network error`);
        return { ok: false };
      }
    },
  };
}

/** A real provider was asked for but its secret is missing: fail loudly in the logs, never pretend to send. */
function notConfigured(name: string): SmsProvider {
  return {
    name,
    async send(to: string) {
      console.info(`[sms:${name}] NOT configured (missing secret), nothing sent to ${maskPhone(to)}`);
      return { ok: false };
    },
  };
}

export function getProvider(name: string | undefined, env: (k: string) => string | undefined = () => undefined): SmsProvider {
  switch (name ?? 'mock') {
    case 'textbee': {
      const key = env('TEXTBEE_API_KEY');
      return key ? textbeeProvider(key, env('TEXTBEE_DEVICE_ID') || undefined) : notConfigured('textbee');
    }
    case 'mock':
    default:
      return mockProvider;
  }
}
