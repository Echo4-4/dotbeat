// Runs the API against a small FAKE Supabase. It checks our wiring, not the real project.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const seen = [];
const user = { id: '00000000-0000-0000-0000-000000000001', email: 'a@x.com', email_confirmed_at: '2026-01-01', user_metadata: { display_name: 'A' }, identities: [{}] };
const session = { access_token: 'h.eyJleHAiOjQxMDI0NDQ4MDB9.s', refresh_token: 'r1', expires_in: 3600, token_type: 'bearer', user };
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', () => {
    seen.push(`${req.method} ${req.url}`);
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' }); res.end(j ? JSON.stringify(j) : ''); };
    if (req.url.startsWith('/auth/v1/token')) {
      if (body.includes('outage')) return send(503, {});
      return body.includes('wrong') ? send(400, { code: 'invalid_credentials', msg: 'bad' }) : send(200, session);
    }
    if (req.url.startsWith('/auth/v1/verify')) return body.includes('bad') ? send(403, { code: 'otp_expired', msg: 'old' }) : send(200, session);
    if (req.url.startsWith('/auth/v1/signup')) return send(200, body.includes('taken') ? { ...user, identities: [] } : user);
    if (req.url.startsWith('/auth/v1/user')) return send(200, user);
    if (req.url.startsWith('/auth/v1/logout')) return send(204);
    if (req.url.startsWith('/rest/v1/')) return send(201);
    send(404, {});
  });
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/auth/`;
});
test.after(() => { api.close(); fake.close(); });

const post = (p, body, cookie) => fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json', ...(cookie && { cookie }) }, body: JSON.stringify(body ?? {}) });
const code = async (r) => (await r.json()).error.code;

test('register: success, taken email, short password', async () => {
  const u = { email: 'a@x.com', password: 'password123', displayName: 'A' };
  assert.equal((await post('register', u)).status, 201);
  assert.equal(await code(await post('register', { ...u, email: 'taken@x.com' })), 'EMAIL_TAKEN');
  assert.equal(await code(await post('register', { ...u, password: 'short' })), 'VALIDATION_FAILED');
});
test('login: sets cookies and creates profile and settings rows', async () => {
  const r = await post('login', { email: 'a@x.com', password: 'password123' });
  assert.equal(r.status, 200);
  assert.ok(r.headers.getSetCookie().some((c) => c.startsWith('dotbeat_access=') && c.includes('HttpOnly')));
  assert.ok(seen.some((s) => s.includes('/rest/v1/profiles')) && seen.some((s) => s.includes('/rest/v1/user_settings')));
  assert.equal(await code(await post('login', { email: 'a@x.com', password: 'wrong' })), 'INVALID_CREDENTIALS');
});
test('me needs a cookie', async () => {
  assert.equal((await fetch(base + 'me')).status, 401);
  assert.equal((await fetch(base + 'me', { headers: { cookie: `dotbeat_access=${session.access_token}` } })).status, 200);
});
test('logout works with only the refresh cookie', async () => {
  assert.equal((await post('logout', {}, 'dotbeat_refresh=r1')).status, 204);
  assert.ok(seen.some((s) => s.includes('/auth/v1/logout?scope=local')));
});
test('reset password: bad link, then success', async () => {
  assert.equal(await code(await post('reset-password', { token: 'bad', password: 'password123' })), 'TOKEN_INVALID_OR_EXPIRED');
  assert.equal((await post('reset-password', { token: 'good', password: 'password123' })).status, 200);
});
test('refresh: rotates, and an outage does not clear cookies', async () => {
  assert.equal((await post('refresh', {}, 'dotbeat_refresh=r1')).status, 200);
  const r = await post('refresh', {}, 'dotbeat_refresh=outage');
  assert.ok(r.status >= 500);
  assert.equal(r.headers.getSetCookie().length, 0);
});
test('verify email: a good link signs in, a bad link does not', async () => {
  const ok = await post('verify-email', { token: 'good' });
  assert.equal(ok.status, 200);
  assert.ok(ok.headers.getSetCookie().some((c) => c.startsWith('dotbeat_access=')));
  assert.equal((await ok.json()).user.email, 'a@x.com');
  const bad = await post('verify-email', { token: 'bad' });
  assert.equal(await code(bad), 'TOKEN_INVALID_OR_EXPIRED');
  assert.equal(bad.headers.getSetCookie().length, 0);
});
test('parallel login guesses are rate limited', async () => {
  const all = await Promise.all(Array.from({ length: 40 }, () => post('login', { email: 'a@x.com', password: 'wrong' })));
  assert.ok(all.filter((r) => r.status === 429).length >= 20);
});
