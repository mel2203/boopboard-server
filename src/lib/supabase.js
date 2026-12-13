import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be set in the server environment.');
}

// This client uses only the public key. Each authenticated request supplies its
// user's access token so Supabase RLS continues to protect their rows.
export const createUserSupabase = (accessToken) => createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
});

export const supabaseAuth = createUserSupabase();
