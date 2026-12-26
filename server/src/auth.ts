import { Router } from 'express';
import { authFail, fail, isOutage } from './errors';
import { clearCookies, ensureRows, requireUser, setCookies, userWithName } from './session';
import { supabase } from './supabase';

export const auth = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkEmail(v: unknown): string {
  if (typeof v !== 'string' || !EMAIL_RE.test(v.trim())) fail(400, 'VALIDATION_FAILED', 'Enter a valid email address.');
  return v.trim().toLowerCase();
}
function checkPassword(v: unknown): string {
  if (typeof v !== 'string' || v.length < 8 || v.length > 72) fail(400, 'VALIDATION_FAILED', 'Password must be 8 to 72 characters.');
  return v;
}

auth.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body ?? {};
  const name = typeof displayName === 'string' ? displayName.trim() : '';
  if (!name || name.length > 50) fail(400, 'VALIDATION_FAILED', 'Enter a display name of up to 50 characters.');
  const { data, error } = await supabase().auth.signUp({
    email: checkEmail(email), password: checkPassword(password), options: { data: { display_name: name } },
  });
  // New and existing emails get the same answer, so nobody can find out who has an account.
  if (error && error.code !== 'user_already_exists' && error.code !== 'email_exists') authFail(error);
  res.status(201).json({ ok: true });
});

auth.post('/verify-email', async (req, res) => {
  const { token } = req.body ?? {};
  if (typeof token !== 'string' || !token) fail(400, 'TOKEN_INVALID_OR_EXPIRED', 'This link is invalid or has expired.');
  const { data, error } = await supabase().auth.verifyOtp({ token_hash: token, type: 'email' });
  if (error) authFail(error);
  if (!data.session || !data.user) fail(400, 'TOKEN_INVALID_OR_EXPIRED', 'This link is invalid or has expired.');
  await ensureRows(data.user, data.session.access_token);
  setCookies(res, data.session, false);
  res.json({ user: await userWithName(data.user, data.session.access_token) });
});

auth.post('/resend-verification', async (req, res) => {
  const { error } = await supabase().auth.resend({ type: 'signup', email: checkEmail(req.body?.email) });
  if (error && (error.status === 429 || isOutage(error))) authFail(error);
  res.json({ ok: true }); // same answer whether or not the account exists
});

auth.post('/login', async (req, res) => {
  const { email, password, keepSignedIn } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  const { data, error } = await supabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) authFail(error);
  await ensureRows(data.user, data.session.access_token);
  setCookies(res, data.session, keepSignedIn === true);
  res.json({ user: await userWithName(data.user, data.session.access_token) });
});

auth.post('/refresh', async (req, res) => {
  const token = req.cookies?.dotbeat_refresh;
  const { data, error } = typeof token === 'string'
    ? await supabase().auth.refreshSession({ refresh_token: token })
    : { data: null, error: null };
  // A Supabase outage must not sign people out.
  if (error && (error.status === 429 || isOutage(error))) authFail(error);
  if (!data?.session) { clearCookies(res); fail(401, 'SESSION_REVOKED', 'Please sign in again.'); }
  setCookies(res, data.session, req.cookies?.dotbeat_keep === '1');
  res.json({ ok: true });
});

// Works even when the access cookie is missing or expired.
async function signOut(cookies: Record<string, unknown>, scope: 'local' | 'global') {
  const { dotbeat_access: access, dotbeat_refresh: refresh } = cookies;
  if (typeof access !== 'string' && typeof refresh !== 'string') fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  if (typeof access === 'string') {
    const { error } = await supabase().auth.admin.signOut(access, scope);
    if (!error) return;
    if (typeof refresh !== 'string') authFail(error);
  }
  const { data, error } = await supabase().auth.refreshSession({ refresh_token: refresh as string });
  if (error) authFail(error);
  const result = await supabase().auth.admin.signOut(data.session!.access_token, scope);
  if (result.error) authFail(result.error);
}

auth.post('/logout', async (req, res) => {
  await signOut(req.cookies ?? {}, 'local');
  clearCookies(res);
  res.status(204).end();
});
auth.post('/logout-all', async (req, res) => {
  await signOut(req.cookies ?? {}, 'global');
  clearCookies(res);
  res.status(204).end();
});

auth.post('/forgot-password', async (req, res) => {
  const { error } = await supabase().auth.resetPasswordForEmail(checkEmail(req.body?.email));
  if (error && (error.status === 429 || isOutage(error))) authFail(error);
  res.json({ ok: true });
});

auth.post('/reset-password', async (req, res) => {
  const { token, password } = req.body ?? {};
  const next = checkPassword(password); // check first, so a bad password doesn't use up the link
  if (typeof token !== 'string' || !token) fail(400, 'TOKEN_INVALID_OR_EXPIRED', 'This link is invalid or has expired.');
  const client = supabase();
  const verified = await client.auth.verifyOtp({ token_hash: token, type: 'recovery' });
  if (verified.error) authFail(verified.error);
  const { error } = await client.auth.updateUser({ password: next });
  if (error) authFail(error);
  await client.auth.signOut({ scope: 'global' });
  clearCookies(res);
  res.json({ ok: true });
});

auth.get('/me', async (req, res) => {
  const { user, token } = await requireUser(req);
  res.json({ user: await userWithName(user, token) });
});
