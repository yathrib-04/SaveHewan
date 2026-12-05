import type { SupportedStorage } from '@supabase/supabase-js';
import { localCentre, localInsights, localSurvivor } from './local.ts';
import { supabaseCentre, supabaseInsights, supabasePublic, supabaseSurvivor } from './supabase.ts';
import type { CentreApi, InsightsApi, PublicApi, SurvivorApi } from './types.ts';

export * from './types.ts';

export const BACKEND_MODE: 'supabase' | 'local' =
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY ? 'supabase' : 'local';

export function makeSurvivorApi(storage: SupportedStorage): SurvivorApi {
  return BACKEND_MODE === 'supabase' ? supabaseSurvivor(storage) : localSurvivor();
}
export function makeCentreApi(): CentreApi {
  return BACKEND_MODE === 'supabase' ? supabaseCentre() : localCentre();
}
export function publicApi(): PublicApi {
  return BACKEND_MODE === 'supabase' ? supabasePublic() : localSurvivor();
}
export function makeInsightsApi(): InsightsApi {
  return BACKEND_MODE === 'supabase' ? supabaseInsights() : localInsights();
}
