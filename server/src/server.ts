import express, { NextFunction, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import { randomBytes, randomUUID } from 'crypto';
import { hashPassword, verifyPassword } from './password';
import { Session, sha256, store } from './store';

const PORT = Number(process.env.PORT ?? 4000);
const SECURE_COOKIES = process.env.COOKIE_SECURE !== 'false'; // set COOKIE_SECURE=false only for local http testing

const ACCESS_MS = 15 * 60 * 1000;
const REFRESH_LONG_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_SHORT_MS = 24 * 60 * 60 * 1000;
const VERIFY_MS = 24 * 60 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
function fail(status: number, code: string, message: string): never {
  throw new ApiError(status, code, message);
}

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

// Used to keep login timing the same whether or not the email exists.
const dummyHashPromise = hashPassword('not-a-real-password');

function publicUser(u: { id: string; email: string; displayName: string; emailVerified: boolean }) {
  return { id: u.id, email: u.email, displayName: u.displayName, emailVerified: u.emailVerified };
}

function setAuthCookies(res: Response, access: string, refresh: string, refreshMaxAge: number) {
  res.cookie('dotbeat_access', access, {
    httpOnly: true, secure: SECURE_COOKIES, sameSite: 'strict', path: '/', maxAge: ACCESS_MS,
  });
  res.cookie('dotbeat_refresh', refresh, {
    httpOnly: true, secure: SECURE_COOKIES, sameSite: 'strict', path: '/api/v1/auth/refresh', maxAge: refreshMaxAge,
  });
}

function clearAuthCookies(res: Response) {
  res.clearCookie('dotbeat_access', { path: '/' });
  res.clearCookie('dotbeat_refresh', { path: '/api/v1/auth/refresh' });
}

function issueSession(userId: string, keepSignedIn: boolean, familyId: string = randomUUID()) {
  const secret = randomBytes(32).toString('base64url');
  const id = randomUUID();
  const ttl = keepSignedIn ? REFRESH_LONG_MS : REFRESH_SHORT_MS;
  store.sessions.set(id, {
    id, userId, familyId, refreshHash: sha256(secret), keepSignedIn,
    expiresAt: Date.now() + ttl, revoked: false, rotated: false,
  });
  const access = randomBytes(32).toString('base64url');
  store.accessTokens.set(sha256(access), { sessionId: id, expiresAt: Date.now() + ACCESS_MS });
  return { access, refresh: `${id}.${secret}`, refreshMaxAge: ttl };
}

// Reads the access cookie and returns the live session, or throws 401.
function requireSession(req: Request): Session {
  const token = req.cookies?.dotbeat_access;
  if (typeof token !== 'string') fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  const entry = store.accessTokens.get(sha256(token));
  if (!entry || entry.expiresAt < Date.now()) fail(401, 'TOKEN_EXPIRED', 'Your session has expired. Sign in again.');
  const session = store.sessions.get(entry.sessionId);
  if (!session || session.revoked || session.expiresAt < Date.now()) {
    fail(401, 'SESSION_REVOKED', 'Your session has ended. Sign in again.');
  }
  return session;
}

// POST /api/v1/auth/register
app.post('/api/v1/auth/register', async (req, res) => {
  const { email, password, displayName } = req.body ?? {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) fail(400, 'VALIDATION_FAILED', 'Enter a valid email address.');
  if (typeof password !== 'string' || password.length < 8) fail(400, 'VALIDATION_FAILED', 'Password must be at least 8 characters.');
  if (typeof displayName !== 'string' || !displayName.trim()) fail(400, 'VALIDATION_FAILED', 'Enter a display name.');
  if (store.emailTaken(email)) fail(409, 'EMAIL_TAKEN', 'An account with this email already exists.');

  const user = store.createUser({
    email: email.trim().toLowerCase(),
    displayName: displayName.trim(),
    passwordHash: await hashPassword(password),
  });

  const token = randomBytes(32).toString('base64url');
  store.verifyTokens.set(sha256(token), { userId: user.id, expiresAt: Date.now() + VERIFY_MS });
  // Development stand-in for an email provider. Replace with a real send before launch.
  console.log(`[dev] verification token for ${user.email}: ${token}`);

  res.status(201).json({ user: publicUser(user) });
});

// POST /api/v1/auth/verify-email
app.post('/api/v1/auth/verify-email', (req, res) => {
  const { token } = req.body ?? {};
  const entry = typeof token === 'string' ? store.verifyTokens.get(sha256(token)) : undefined;
  if (!entry || entry.expiresAt < Date.now()) fail(400, 'TOKEN_INVALID_OR_EXPIRED', 'This link is invalid or has expired.');
  store.verifyTokens.delete(sha256(token));
  const user = store.users.get(entry.userId);
  if (user) user.emailVerified = true;
  res.json({ ok: true });
});

// POST /api/v1/auth/login
app.post('/api/v1/auth/login', async (req, res) => {
  const { email, password, keepSignedIn } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');

  const user = store.findByEmail(email);
  if (user?.lockedUntil && user.lockedUntil > Date.now()) {
    fail(423, 'ACCOUNT_LOCKED', 'Too many failed attempts. Try again in 15 minutes.');
  }

  const passwordOk = user
    ? await verifyPassword(password, user.passwordHash)
    : (await verifyPassword(password, await dummyHashPromise), false);

  if (!user || !passwordOk) {
    if (user) {
      user.failedLogins += 1;
      if (user.failedLogins >= MAX_FAILED_LOGINS) {
        user.lockedUntil = Date.now() + LOCK_MS;
        user.failedLogins = 0;
      }
    }
    fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  user.failedLogins = 0;
  user.lockedUntil = null;
  if (!user.emailVerified) fail(403, 'EMAIL_NOT_VERIFIED', 'Verify your email before signing in.');

  const s = issueSession(user.id, keepSignedIn === true);
  setAuthCookies(res, s.access, s.refresh, s.refreshMaxAge);
  res.json({ user: publicUser(user) });
});

// POST /api/v1/auth/refresh  (rotates the refresh token; reuse revokes the whole family)
app.post('/api/v1/auth/refresh', (req, res) => {
  const raw = req.cookies?.dotbeat_refresh;
  const [id, secret] = typeof raw === 'string' ? raw.split('.') : [];
  const old = id ? store.sessions.get(id) : undefined;
  if (!old || !secret || old.refreshHash !== sha256(secret)) {
    clearAuthCookies(res);
    fail(401, 'SESSION_REVOKED', 'Please sign in again.');
  }
  if (old.rotated) {
    // A token that was already exchanged is being used again: treat as theft.
    store.revokeFamily(old.familyId);
    clearAuthCookies(res);
    fail(401, 'SESSION_REVOKED', 'Your session was ended for security. Sign in again.');
  }
  if (old.revoked || old.expiresAt < Date.now()) {
    clearAuthCookies(res);
    fail(401, 'SESSION_REVOKED', 'Please sign in again.');
  }

  old.rotated = true;
  old.revoked = true;
  const next = issueSession(old.userId, old.keepSignedIn, old.familyId);
  setAuthCookies(res, next.access, next.refresh, next.refreshMaxAge);
  res.json({ ok: true });
});

// POST /api/v1/auth/logout
app.post('/api/v1/auth/logout', (req, res) => {
  const session = requireSession(req);
  session.revoked = true;
  clearAuthCookies(res);
  res.status(204).end();
});

// POST /api/v1/auth/logout-all
app.post('/api/v1/auth/logout-all', (req, res) => {
  const session = requireSession(req);
  store.revokeAllForUser(session.userId);
  clearAuthCookies(res);
  res.status(204).end();
});

// GET /api/v1/auth/me
app.get('/api/v1/auth/me', (req, res) => {
  const session = requireSession(req);
  const user = store.users.get(session.userId);
  if (!user) fail(401, 'UNAUTHENTICATED', 'Sign in to continue.');
  res.json({ user: publicUser(user) });
});

// Error handler: every error uses the shared { error: { code, message } } shape.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (typeof err === 'object' && err !== null && (err as { type?: string }).type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'VALIDATION_FAILED', message: 'Request body must be valid JSON.' } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { code: 'UNKNOWN', message: 'Something went wrong. Please try again.' } });
});

app.listen(PORT, () => console.log(`DotBeat auth listening on :${PORT}`));
