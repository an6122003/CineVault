import { createClient } from '@supabase/supabase-js';

// Use environment variables if available, otherwise fallback to the provided credentials.
// This prevents "supabaseUrl is required" errors if the build tool doesn't expose the non-prefixed env vars.
const DEFAULT_SUPABASE_URL = 'https://uphssoioamcovanchjjz.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_lV5BlgImJXtbWv4qhI8Sng_kAe4chqc';

// Safe access helper for different environment variable styles
const getEnvVar = (key: string, viteKey: string, fallback: string) => {
  let value = '';
  
  // Try process.env (Node/Webpack/CRA)
  try {
    if (typeof process !== 'undefined' && process.env) {
      value = process.env[key] || '';
    }
  } catch(e) {}

  // Try import.meta.env (Vite)
  if (!value) {
    try {
      const metaEnv = (import.meta as any).env;
      if (metaEnv) {
        value = metaEnv[key] || metaEnv[viteKey] || '';
      }
    } catch (e) {}
  }

  return value || fallback;
};

const supabaseUrl = getEnvVar('SUPABASE_DB_ENDPOINT', 'VITE_SUPABASE_DB_ENDPOINT', DEFAULT_SUPABASE_URL);
const supabaseKey = getEnvVar('SUPABASE_DB_API_KEY', 'VITE_SUPABASE_DB_API_KEY', DEFAULT_SUPABASE_KEY);

export const supabase = createClient(supabaseUrl, supabaseKey);