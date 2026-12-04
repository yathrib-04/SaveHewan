// SYNTHETIC SAMPLE DATA. Not real organisations. Every row is marked (sample) and [verify].
// The same rows are written to supabase/seed.sql by scripts/gen-seed.ts.
import { CENTRE_NAMES } from './content.ts';

export type ServiceType = 'medical' | 'legal' | 'counsel' | 'shelter';
export interface Service { id: string; type: ServiceType; name_en: string; name_am: string; name_om: string; subcity: string; hours: string; phone: string; is_sample: boolean }
export interface Centre { id: string; name_en: string; name_am: string; name_om: string; is_sample: boolean }

export const SUBCITIES = ['Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'];

const NAMES: Record<ServiceType, [string, string, string]> = {
  medical: ['One-Stop Centre (sample)', 'የአንድ ማዕከል አገልግሎት (ናሙና)', 'Giddugala Tajaajila Tokkoo (fakkeenya)'],
  legal: ['Free legal aid (sample)', 'ነፃ የሕግ ድጋፍ (ናሙና)', 'Deeggarsa seeraa bilisaa (fakkeenya)'],
  counsel: ['Counselling centre (sample)', 'የምክር ማዕከል (ናሙና)', 'Giddugala gorsaa (fakkeenya)'],
  shelter: ["Women's safe house (sample)", 'የሴቶች መጠለያ (ናሙና)', 'Mana baqannaa dubartootaa (fakkeenya)'],
};

const DIR: [ServiceType, string][] = [
  ['medical', 'Lideta'], ['medical', 'Yeka'], ['legal', 'Arada'], ['legal', 'Bole'], ['counsel', 'Kirkos'],
  ['counsel', 'Gulele'], ['shelter', 'Addis Ababa'], ['medical', 'Kolfe Keranio'], ['legal', 'Nifas Silk-Lafto'],
];

export const SAMPLE_SERVICES: Service[] = DIR.map(([type, subcity], i) => ({
  id: `00000000-0000-4000-8000-0000000001${String(i + 1).padStart(2, '0')}`,
  type, subcity, name_en: NAMES[type][0], name_am: NAMES[type][1], name_om: NAMES[type][2],
  hours: '[verify]', phone: '[verify]', is_sample: true,
}));

export const SAMPLE_CENTRES: Centre[] = CENTRE_NAMES[0].map((_, i) => ({
  id: `00000000-0000-4000-8000-0000000002${String(i + 1).padStart(2, '0')}`,
  name_en: CENTRE_NAMES[0][i], name_am: CENTRE_NAMES[1][i], name_om: CENTRE_NAMES[2][i], is_sample: true,
}));

/** Shelter addresses are never shown. */
export const SHELTER_WHERE: [string, string, string] = ['Address shared by phone after a safety check', 'አድራሻው ከደህንነት ማረጋገጫ በኋላ በስልክ ይነገራል', "Teessoon erga mirkanaa'ee booda bilbilaan himama"];
export const VERIFY_DETAIL: [string, string, string] = ['Hours and phone: [verify]', 'ሰዓትና ስልክ፦ [ይረጋገጥ]', "Sa'aatii fi bilbila: [mirkaneessi]"];
