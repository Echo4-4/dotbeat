import { Request, Response } from 'express';
import type { Session, User } from '@supabase/supabase-js';
import { authFail, fail, isOutage } from './errors';
import { supabase } from './supabase';

const secure = () => process.env.COOKIE_SECURE !== 'false';
const base = () => ({ httpOnly: true, secure: secure(), sameSite: 'strict' as const });
const REFRESH_PATH = '/api/v1/auth'; // logout needs the refresh cookie too

export function setCookies(res: Response, s: Session, keep: boolean) {
  res.cookie('dotbeat_access', s.access_token, { ...base(), path: '/', maxAge: s.expires_in * 1000 });
  // Without "keep signed in" these are browser-session cookies.
  const maxAge = keep ? 30 * 24 * 60 * 60 * 1000 : undefined;
  res.cookie('dotbeat_refresh', s.refresh_token, { ...base(), path: REFRESH_PATH, maxAge });
  if (keep) res.cookie('dotbeat_keep', '1', { ...base(), path: REFRESH_PATH, maxAge });
  else res.clearCookie('dotbeat_keep', { path: REFRESH_PATH });
}

export function clearCookies(res: Response) {
  res.clearCookie('dotbeat_access', { path: '/' });
  res.clearCookie('dotbeat_refresh', { path: REFRESH_PATH });
  res.clearCookie('dotbeat_keep', { path: REFRESH_PATH });
}

export const publicUser = (u: User) => ({
  id: u.id,
  email: u.email ?? '',
  displayName: String(u.user_metadata?.display_name ?? ''),
  emailVerified: Boolean(u.email_confirmed_at),
});

// The name saved in profiles wins over the one given at sign-up. A failed read never blocks sign-in.
export async function userWithName(u: User, token: string) {
  const { data, error } = await supabase(token).from('profiles').select('display_name').eq('user_id', u.id).maybeSingle();
  if (error) console.error('userWithName', error.code, error.message);
  return { ...publicUser(u), displayName: data?.display_name || publicUser(u).displayName };
}

// Use this on every protected route. `db` acts as the signed-in user, so database rules apply.
export async function requireUser(req: Request) {
  const token = req.cookies?.dotbeat_access;
  if (typeof token !== 'string') fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  const { data, error } = await supabase().auth.getUser(token);
  if (error && (error.status === 429 || isOutage(error))) authFail(error);
  if (error || !data.user) fail(401, 'TOKEN_EXPIRED', 'Your session has expired. Sign in again.');
  return { user: data.user, token, db: supabase(token) };
}

// The database has no sign-up trigger, so create the two rows on sign-in if they are missing.
export async function ensureRows(user: User, token: string) {
  const db = supabase(token);
  const opts = { onConflict: 'user_id', ignoreDuplicates: true };
  const results = await Promise.all([
    db.from('profiles').upsert({ user_id: user.id, display_name: publicUser(user).displayName }, opts),
    db.from('user_settings').upsert({ user_id: user.id }, opts),
  ]);
  for (const r of results) if (r.error) console.error('ensureRows', r.error.code, r.error.message);
}
