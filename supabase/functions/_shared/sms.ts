// Pluggable SMS provider for alerts the server must send by itself (decoy code, safety timer, USSD).
// "mock" logs a MASKED number and never the message body. "smsgate" and "textbee" send a real SMS through
// an Android phone with an Ethiopian SIM, running the SMS Gateway for Android app (https://sms-gate.app)
// or the textbee app (https://textbee.dev). An Ethiopian aggregator (for example AfroMessage) can be added
// here with the same interface once its API is confirmed.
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

const SMSGATE_URL = 'https://api.sms-gate.app/3rdparty/v1/messages';

/**
 * SMS Gateway for Android (public cloud server): our server sends with the username and password the app shows
 * under Cloud Server, and the phone sends a normal SMS from its SIM. Accepted (202) is not yet delivered: the
 * phone must be on and online. Logs only a masked number and the HTTP status, never the message.
 */
export function smsGateProvider(username: string, password: string, deviceId?: string, fetchFn: typeof fetch = fetch): SmsProvider {
  const auth = 'Basic ' + btoa(`${username}:${password}`);
  return {
    name: 'smsgate',
    async send(to: string, body: string) {
      try {
        const r = await fetchFn(SMSGATE_URL, {
          method: 'POST',
          headers: { Authorization: auth, 'Content-Type': 'application/json' },
          body: JSON.stringify({ textMessage: { text: body }, phoneNumbers: [toInternational(to)], ...(deviceId ? { deviceId } : {}) }),
        });
        await r.body?.cancel().catch(() => undefined);
        console.info(`[sms:smsgate] to=${maskPhone(to)} status=${r.status} ok=${r.ok}`);
        return { ok: r.ok };
      } catch {
        console.info(`[sms:smsgate] to=${maskPhone(to)} network error`);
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
    case 'smsgate': {
      const user = env('SMSGATE_USERNAME');
      const pass = env('SMSGATE_PASSWORD');
      return user && pass ? smsGateProvider(user, pass, env('SMSGATE_DEVICE_ID') || undefined) : notConfigured('smsgate');
    }
    case 'textbee': {
      const key = env('TEXTBEE_API_KEY');
      return key ? textbeeProvider(key, env('TEXTBEE_DEVICE_ID') || undefined) : notConfigured('textbee');
    }
    case 'mock':
    default:
      return mockProvider;
  }
}
