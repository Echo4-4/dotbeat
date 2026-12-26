// Runs profile and settings against a small FAKE Supabase. It does not check the real privacy rules.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const profileRow = { display_name: 'New Name', handle: 'ada', city: null, bio: '', avatar_color: null };
const settingsRow = { theme: 'dark', audio_quality: 'high', crossfade: 4, data_saver: false };
let blocked = false;
const writes = [];
const selects = [];
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    if (url.searchParams.has('select')) selects.push(url.searchParams.get('select'));
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    if (url.pathname === '/auth/v1/user') {
      return send(200, { id: 'u1', email: 'a@x.com', email_confirmed_at: 'now', user_metadata: { display_name: 'Old Name' } });
    }
    const table = url.pathname.split('/').pop();
    let row = table === 'profiles' ? profileRow : settingsRow;
    if (req.method === 'PATCH') {
      const patch = JSON.parse(body);
      writes.push({ table, patch, filter: url.searchParams.get('user_id') });
      if (patch.handle === 'taken') return send(409, { code: '23505', message: 'duplicate key' });
      row = { ...row, ...patch };
    }
    const rows = blocked ? [] : [row];
    if (req.method === 'POST') return send(201, []);
    if (String(req.headers.accept).includes('vnd.pgrst.object')) {
      return rows.length ? send(200, rows[0]) : send(406, { code: 'PGRST116', details: 'The result contains 0 rows', message: 'no rows' });
    }
    send(200, rows);
  });
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/`;
});
test.after(() => { api.close(); fake.close(); });

const call = async (method, path, body, signedIn = true) => {
  const r = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(signedIn && { cookie: 'dotbeat_access=good' }) },
    body: body && JSON.stringify(body),
  });
  return { status: r.status, body: await r.json() };
};

test('all four routes need sign-in', async () => {
  for (const method of ['GET', 'PATCH']) {
    for (const path of ['me/profile', 'me/settings']) {
      assert.equal((await call(method, path, undefined, false)).status, 401, `${method} ${path}`);
    }
  }
});
test('GET profile returns camelCase and never asks for plan', async () => {
  const r = await call('GET', 'me/profile');
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.profile, { displayName: 'New Name', handle: 'ada', city: null, bio: '', avatarColor: null });
  assert.ok(!selects.some((s) => s.includes('plan')));
});
test('PATCH profile updates only your own row', async () => {
  const r = await call('PATCH', 'me/profile', { displayName: '  Ada L  ', handle: 'Ada_1' });
  assert.equal(r.status, 200);
  assert.deepEqual(writes.at(-1), { table: 'profiles', patch: { display_name: 'Ada L', handle: 'ada_1' }, filter: 'eq.u1' });
});
test('plan, userId, unknown and invalid fields never reach the database', async () => {
  const before = writes.length;
  const bad = [{ plan: 'premium' }, { userId: 'u2' }, { user_id: 'u2' }, { constructor: 'x' }, {}, [], { bio: 'a'.repeat(161) }, { displayName: ' ' }, { handle: 'a b' }];
  for (const body of bad) {
    const r = await call('PATCH', 'me/profile', body);
    assert.equal(r.status, 400, JSON.stringify(body));
  }
  assert.equal(writes.length, before);
});
test('a taken handle gives 409', async () => {
  const r = await call('PATCH', 'me/profile', { handle: 'taken' });
  assert.equal(r.status, 409);
  assert.equal(r.body.error.code, 'HANDLE_TAKEN');
});
test('GET and PATCH settings', async () => {
  assert.equal((await call('PATCH', 'me/settings', { theme: 'system' })).status, 200);
  assert.equal((await call('GET', 'me/settings')).body.settings.audioQuality, 'high');
  const r = await call('PATCH', 'me/settings', { dataSaver: true, crossfade: 0 });
  assert.equal(r.body.settings.dataSaver, true);
  assert.deepEqual(writes.at(-1).patch, { data_saver: true, crossfade: 0 });
  for (const body of [{ crossfade: 13 }, { theme: 'pink' }, { autoplay: 'yes' }]) {
    assert.equal((await call('PATCH', 'me/settings', body)).status, 400, JSON.stringify(body));
  }
});
test('an update blocked without an error is not reported as saved', async () => {
  blocked = true;
  const r = await call('PATCH', 'me/settings', { autoplay: false });
  blocked = false;
  assert.equal(r.status, 500);
});
test('auth/me shows the name from profiles', async () => {
  assert.equal((await call('GET', 'auth/me')).body.user.displayName, 'New Name');
});
