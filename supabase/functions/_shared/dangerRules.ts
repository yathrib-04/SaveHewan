// REVIEWED RULES FILE. The danger check runs BEFORE any AI, on the phone and again on the server.
// Matching is lower-case substring matching. Lists start from the prototype's send().
// Lines marked "added" were not in the prototype: the domain lead must review them.
// Change log: v1 prototype lists (team) + added English phrases (build day).

export const DANGER_RULES: Record<'en' | 'am' | 'om', string[]> = {
  en: [
    'kill', 'knife', 'gun', 'choke', 'strangl', 'bleeding', 'locked me', 'following me',
    // added
    'going to hurt me', 'hurt me tonight', 'he will hurt', 'threatened to kill', 'want to die', 'end my life', 'suicide',
    'he is coming', 'outside my door', 'broke the door', 'can\'t breathe', 'cannot breathe', 'help me now',
  ],
  am: ['ይገድለኛል', 'ሊገድለኝ', 'ቢላ', 'ሽጉጥ', 'አንቆ', 'ደም'],
  om: ['ajjeesa', 'billaa', 'qawwee', 'dhiiga', 'na hordofa', 'na cufe'],
};

export const INTENT_RULES: Record<'abuse' | 'proof' | 'where' | 'report' | 'person', string[]> = {
  abuse: ['abuse', 'hit', 'beat', 'insult', 'control', 'slap', 'ጥቃት', 'መታኝ', 'ደበደበኝ', 'ይሰድበኛል', 'ይመታኛል', 'miidhaa', 'na reebe', 'na rukute', 'na arrabsa'],
  proof: ['proof', 'evidence', 'photo', 'screenshot', 'ማስረጃ', 'ፎቶ', 'ragaa', 'suuraa'],
  where: ['where', 'place', 'centre', 'center', 'shelter', 'hospital', 'የት', 'ቦታ', 'ማዕከል', 'መጠለያ', 'eessa', 'bakka', 'giddugala'],
  report: ['report', 'police', 'court', 'ሪፖርት', 'ፖሊስ', 'ክስ', 'gabaas', 'poolisii'],
  person: ['person', 'human', 'counsellor', 'talk to', 'ሰው', 'አማካሪ', 'nama', 'gorsaa'],
};

const ALL_DANGER = [...DANGER_RULES.en, ...DANGER_RULES.am, ...DANGER_RULES.om];

export function detectDanger(text: string): boolean {
  const t = text.toLowerCase();
  return ALL_DANGER.some((w) => t.includes(w));
}
