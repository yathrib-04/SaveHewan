// SYNTHETIC SAMPLE DATA. Not real organisations. Every row is marked (sample) and [verify].
// The same rows are written to supabase/seed.sql by scripts/gen-seed.ts.
import { CENTRE_NAMES } from './content.ts';

/** 'work' = Work and money support (skills training, savings, livelihood): the long-term "Rebuild" need. */
export type ServiceType = 'medical' | 'legal' | 'counsel' | 'shelter' | 'work';
export const SERVICE_TYPES: ServiceType[] = ['medical', 'legal', 'counsel', 'shelter', 'work'];
export interface Service { id: string; type: ServiceType; name_en: string; name_am: string; name_om: string; subcity: string; hours: string; phone: string; is_sample: boolean }
export interface Centre { id: string; name_en: string; name_am: string; name_om: string; is_sample: boolean }

export { SUBCITIES } from '../../supabase/functions/_shared/taxonomy.ts';

const NAMES: Record<Exclude<ServiceType, 'work'>, [string, string, string]> = {
  medical: ['One-Stop Centre (sample)', 'የአንድ ማዕከል አገልግሎት (ናሙና)', 'Giddugala Tajaajila Tokkoo (fakkeenya)'],
  legal: ['Free legal aid (sample)', 'ነፃ የሕግ ድጋፍ (ናሙና)', 'Deeggarsa seeraa bilisaa (fakkeenya)'],
  counsel: ['Counselling centre (sample)', 'የምክር ማዕከል (ናሙና)', 'Giddugala gorsaa (fakkeenya)'],
  shelter: ["Women's safe house (sample)", 'የሴቶች መጠለያ (ናሙና)', 'Mana baqannaa dubartootaa (fakkeenya)'],
};

// Work and money support: one name per row. REVIEW: native speaker
const WORK: [[string, string, string], string][] = [
  [['Skills training centre (sample)', 'የሙያ ስልጠና ማዕከል (ናሙና)', 'Giddugala leenjii ogummaa (fakkeenya)'], 'Kirkos'],
  [["Women's savings group (sample)", 'የሴቶች የቁጠባ ቡድን (ናሙና)', 'Garee qusannaa dubartootaa (fakkeenya)'], 'Yeka'],
  [['Livelihood support office (sample)', 'የኑሮ ማሻሻያ ድጋፍ ቢሮ (ናሙና)', 'Waajjira deeggarsa jireenyaa (fakkeenya)'], 'Kolfe Keranio'],
];

const DIR: [Exclude<ServiceType, 'work'>, string][] = [
  ['medical', 'Lideta'], ['medical', 'Yeka'], ['legal', 'Arada'], ['legal', 'Bole'], ['counsel', 'Kirkos'],
  ['counsel', 'Gulele'], ['shelter', 'Addis Ababa'], ['medical', 'Kolfe Keranio'], ['legal', 'Nifas Silk-Lafto'],
];

const row = (i: number, type: ServiceType, subcity: string, [name_en, name_am, name_om]: [string, string, string]): Service => ({
  id: `00000000-0000-4000-8000-0000000001${String(i + 1).padStart(2, '0')}`,
  type, subcity, name_en, name_am, name_om, hours: '[verify]', phone: '[verify]', is_sample: true,
});
export const SAMPLE_SERVICES: Service[] = [
  ...DIR.map(([type, subcity], i) => row(i, type, subcity, NAMES[type])),
  ...WORK.map(([names, subcity], i) => row(DIR.length + i, 'work', subcity, names)),
];

export const SAMPLE_CENTRES: Centre[] = CENTRE_NAMES[0].map((_, i) => ({
  id: `00000000-0000-4000-8000-0000000002${String(i + 1).padStart(2, '0')}`,
  name_en: CENTRE_NAMES[0][i], name_am: CENTRE_NAMES[1][i], name_om: CENTRE_NAMES[2][i], is_sample: true,
}));

/** Shelter addresses are never shown. */
export const SHELTER_WHERE: [string, string, string] = ['Address shared by phone after a safety check', 'አድራሻው ከደህንነት ማረጋገጫ በኋላ በስልክ ይነገራል', "Teessoon erga mirkanaa'ee booda bilbilaan himama"];
export const VERIFY_DETAIL: [string, string, string] = ['Hours and phone: [verify]', 'ሰዓትና ስልክ፦ [ይረጋገጥ]', "Sa'aatii fi bilbila: [mirkaneessi]"];
