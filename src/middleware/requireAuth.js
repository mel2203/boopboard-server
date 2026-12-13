import { createUserSupabase, supabaseAuth } from '../lib/supabase.js';

export async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: 'Please sign in to continue.' });

  const token = match[1];
  const { data, error } = await supabaseAuth.auth.getUser(token);
  if (error || !data?.user) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });

  req.user = data.user;
  req.supabase = createUserSupabase(token);
  return next();
}
