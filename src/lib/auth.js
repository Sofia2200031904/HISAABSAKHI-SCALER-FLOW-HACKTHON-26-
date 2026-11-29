import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const authConfigured = Boolean(url?.startsWith('https://') && key && !key.includes('your_'));
export const supabase = authConfigured ? createClient(url, key) : null;

export function normalizePhone(value) {
  const clean = value.replace(/[\s()-]/g, '');
  return /^\d{10}$/.test(clean) ? `+91${clean}` : clean;
}
