// One list of abuse types and sub-cities, shared by the app (My story, Hewan, Learn), the USSD
// menu and the /insights dashboard, so a count means the same thing everywhere.
// The 8 forms come from the organisers' GBV training deck (UN Women). Femicide is in the deck too,
// but it is not a choice: a threat to kill is caught by the crisis check instead.

/** Order matters: USSD category N is ABUSE_TYPES[N - 1]. 'online' = digital abuse (key kept for old stories). */
export const ABUSE_TYPES = ['physical', 'sexual', 'emotional', 'economic', 'harmful', 'online', 'trafficking', 'other'] as const;
export type AbuseType = (typeof ABUSE_TYPES)[number];

export const SUBCITIES = ['Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'] as const;
/** Used in counts when no sub-city was given (for example a USSD report). */
export const NOT_GIVEN = 'Not given';

export const isAbuseType = (x: unknown): x is AbuseType => typeof x === 'string' && (ABUSE_TYPES as readonly string[]).includes(x);
export const isSubcity = (x: unknown): x is (typeof SUBCITIES)[number] => typeof x === 'string' && (SUBCITIES as readonly string[]).includes(x);
