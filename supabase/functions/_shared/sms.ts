// Pluggable SMS provider. For the hackathon only "mock" exists: it logs a MASKED number and
// never the message body. A real provider (an Ethiopian aggregator) implements the same interface.
export interface SmsProvider { name: string; send(to: string, body: string): Promise<{ ok: boolean }> }

export function maskPhone(p: string): string {
  const d = p.replace(/\D/g, '');
  if (d.length < 4) return '••••';
  return '+' + d.slice(0, 3) + '•'.repeat(Math.max(0, d.length - 5)) + d.slice(-2);
}

export function validPhone(p: unknown): p is string {
  return typeof p === 'string' && /^\+?\d[\d\s-]{6,16}\d$/.test(p.trim());
}

export const mockProvider: SmsProvider = {
  name: 'mock',
  async send(to: string, body: string) {
    console.info(`[sms:mock] to=${maskPhone(to)} chars=${body.length}`);
    return { ok: true };
  },
};

export function getProvider(name: string | undefined): SmsProvider {
  switch (name ?? 'mock') {
    case 'mock':
    default:
      return mockProvider;
  }
}
