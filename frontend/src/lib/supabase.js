import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

function isRealValue(value) {
  if (!value) return false;
  const lower = value.toLowerCase();
  return (
    !lower.includes('your_') &&
    !lower.includes('your-project-ref') &&
    !lower.includes('placeholder') &&
    !lower.includes('example')
  );
}

export const isSupabaseConfigured =
  isRealValue(supabaseUrl) && isRealValue(supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
