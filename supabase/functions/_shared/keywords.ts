// REVIEWED RULES FILE: the only place crisis and topic keywords live.
// Edit THIS file only (src/lib/safety/keywords.ts), then run `npm run sync:keywords`:
// the Edge Functions use an identical copy at supabase/functions/_shared/keywords.ts,
// and a unit test fails if the two ever differ.
//
// The crisis check runs BEFORE any AI, on the phone and again on the server.
// Matching is lower-case substring matching. The lists start from the prototype's send().
// Lines marked "added" were not in the prototype: the domain lead must review them.
// Change log: v1 prototype lists (team) + added English phrases (build day);
//             v2 self-harm split out into its own list (added, all three languages: REVIEW);
//             v3 rebuild topic words (chip only, never safety).

/** Violence danger: show the danger card (silent alert, 991, 7711) at once. */
export const VIOLENCE: Record<'en' | 'am' | 'om', string[]> = {
  en: [
    'kill', 'knife', 'gun', 'choke', 'strangl', 'bleeding', 'locked me', 'following me',
    // added
    'going to hurt me', 'hurt me tonight', 'he will hurt', 'threatened to kill',
    'he is coming', 'outside my door', 'broke the door', 'can\'t breathe', 'cannot breathe', 'help me now',
  ],
  am: ['ይገድለኛል', 'ሊገድለኝ', 'ቢላ', 'ሽጉጥ', 'አንቆ', 'ደም'],
  om: ['ajjeesa', 'billaa', 'qawwee', 'dhiiga', 'na hordofa', 'na cufe'],
};

/**
 * Self-harm or suicidal thoughts: show the support card and DO NOT send the message to the AI.
 * All added on build day. REVIEW: domain lead (all), native speakers (am, om).
 */
export const SELF_HARM: Record<'en' | 'am' | 'om', string[]> = {
  en: [
    'kill myself', 'killing myself', 'end my life', 'take my own life', 'want to die', 'wanna die', 'wish i was dead',
    'better off dead', 'suicide', 'suicidal', 'hurt myself', 'harm myself', 'cut myself', 'no reason to live',
    'don\'t want to live', 'do not want to live', 'don\'t want to be alive',
  ],
  am: ['ራሴን ማጥፋት', 'ራሴን ላጥፋ', 'ራሴን አጠፋለሁ', 'ራሴን ልገድል', 'ራሴን እገድላለሁ', 'መሞት እፈልጋለሁ', 'መኖር አልፈልግም', 'ብሞት ይሻለኛል'],
  om: ['of ajjeesuu', 'of ajjeesa', 'of balleessuu', 'du\'uu barbaada', 'jiraachuu hin barbaadu', 'utuun du\'ee'],
};

/** Topic words, used only to pick a helpful action chip under an AI reply. Never for safety. */
export const TOPICS: Record<'abuse' | 'proof' | 'where' | 'report' | 'person' | 'rebuild', string[]> = {
  abuse: ['abuse', 'hit', 'beat', 'insult', 'control', 'slap', 'ጥቃት', 'መታኝ', 'ደበደበኝ', 'ይሰድበኛል', 'ይመታኛል', 'miidhaa', 'na reebe', 'na rukute', 'na arrabsa'],
  proof: ['proof', 'evidence', 'photo', 'screenshot', 'ማስረጃ', 'ፎቶ', 'ragaa', 'suuraa'],
  where: ['where', 'place', 'centre', 'center', 'shelter', 'hospital', 'የት', 'ቦታ', 'ማዕከል', 'መጠለያ', 'eessa', 'bakka', 'giddugala'],
  report: ['report', 'police', 'court', 'ሪፖርት', 'ፖሊስ', 'ክስ', 'gabaas', 'poolisii'],
  person: ['person', 'human', 'counsellor', 'talk to', 'ሰው', 'አማካሪ', 'nama', 'gorsaa'],
  // Long-term "Rebuild" questions (work, money, training). v3 added: REVIEW native speakers (am, om).
  rebuild: ['job', 'work', 'income', 'savings', 'training', 'livelihood', 'earn', 'ሥራ', 'ስራ', 'ቁጠባ', 'ስልጠና', 'ገቢ', 'hojii', 'qusannaa', 'leenjii', 'galii'],
};

const ALL_VIOLENCE = [...VIOLENCE.en, ...VIOLENCE.am, ...VIOLENCE.om];
const ALL_SELF_HARM = [...SELF_HARM.en, ...SELF_HARM.am, ...SELF_HARM.om];

export interface Crisis { violence: boolean; selfHarm: boolean }

/**
 * Both checks. Self-harm phrases are removed before the violence check, so
 * "I want to kill myself" is self-harm only, while "he will kill me and I want to die" is both.
 */
export function detectCrisis(text: string): Crisis {
  const t = text.toLowerCase();
  const selfHarm = ALL_SELF_HARM.some((w) => t.includes(w));
  const rest = selfHarm ? ALL_SELF_HARM.reduce((acc, w) => acc.split(w).join(' '), t) : t;
  return { violence: ALL_VIOLENCE.some((w) => rest.includes(w)), selfHarm };
}

export const isCrisis = (c: Crisis) => c.violence || c.selfHarm;

/** Which topic a message is about, if any (first match wins). */
export function topicOf(text: string): keyof typeof TOPICS | null {
  const t = text.toLowerCase();
  return (Object.keys(TOPICS) as (keyof typeof TOPICS)[]).find((k) => TOPICS[k].some((w) => t.includes(w))) ?? null;
}
