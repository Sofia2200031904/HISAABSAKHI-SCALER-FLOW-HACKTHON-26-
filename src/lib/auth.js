import { createClient } from '@supabase/supabase-js';

export const authBuildMarker = 'hisaabsakhi-supabase-v2';

// These are browser-safe Supabase values. Environment variables override them
// for local/custom deployments; the fallback keeps the public demo bootable.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://udvhpvxdbbqthlhxennc.supabase.co';
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_curUh530rWtNp3VLeKE0w_OV4IqaF4';
export const authConfigured = Boolean(url?.startsWith('https://') && key && !key.includes('your_') && authBuildMarker === 'hisaabsakhi-supabase-v2');
export const supabase = authConfigured ? createClient(url, key) : null;

export function normalizePhone(value) {
  const clean = value.replace(/[\s()-]/g, '');
  return /^\d{10}$/.test(clean) ? `+91${clean}` : clean;
}
