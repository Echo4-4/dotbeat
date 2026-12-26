// Runs liked songs against a small FAKE Supabase. It does not check the real privacy rules.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

let rows = [];
let nextId = 1;
let blocked = false;
const inserts = [];
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    if (url.pathname === '/auth/v1/user') return send(200, { id: 'u1', email: 'a@x.com' });
    const q = url.searchParams;
    const value = (name) => (q.get(name) ?? '').split('.').slice(1).join('.');
    const matches = (r) =>
      (!q.has('user_id') || r.user_id === value('user_id')) &&
      (!q.has('song_id') || r.song_id === Number(value('song_id'))) &&
      (!q.has('id') || r.id < Number(value('id')));
    if (req.method === 'POST') {
      const row = JSON.parse(body);
      inserts.push(row);
      if (row.song_id === 999) return send(409, { code: '23503', message: 'foreign key' });
      rows.push({ id: nextId++, user_id: 'u1', song_id: row.song_id });
      return send(201, []);
    }
    if (req.method === 'DELETE') {
      const gone = blocked ? [] : rows.filter(matches);
      rows = rows.filter((r) => !gone.includes(r));
      return send(200, gone);
    }
    const found = rows.filter(matches).sort((a, b) => b.id - a.id).slice(0, Number(q.get('limit')));
    send(200, found.map((r) => ({
      id: r.id, created_at: '2026-12-26T00:00:00Z',
      songs: { id: r.song_id, title: `Song ${r.song_id}`, genre: null, duration: 61, cover_url: null, artists: null },
    })));
  });
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/me/likes`;
});
test.after(() => { api.close(); fake.close(); });

const call = async (method, path = '', signedIn = true) => {
  const r = await fetch(base + path, { method, headers: signedIn ? { cookie: 'dotbeat_access=good' } : {} });
  return { status: r.status, body: await r.json() };
};

test('every likes route needs sign-in', async () => {
  for (const [method, path] of [['GET', ''], ['PUT', '/1'], ['DELETE', '/1']]) {
    assert.equal((await call(method, path, false)).status, 401, method);
  }
});
test('liking twice saves one like, and user_id is left to the database', async () => {
  assert.deepEqual((await call('PUT', '/5')).body, { liked: true });
  assert.equal((await call('PUT', '/5')).status, 200);
  assert.deepEqual(inserts, [{ song_id: 5 }]);
});
test('lists newest first, in pages', async () => {
  await call('PUT', '/7');
  const first = await call('GET', '?limit=1');
  assert.deepEqual(first.body.items.map((s) => s.id), [7]);
  assert.equal(first.body.items[0].durationText, '1:01');
  assert.ok(first.body.items[0].likedAt);
  const second = await call('GET', `?limit=1&cursor=${first.body.nextCursor}`);
  assert.deepEqual(second.body.items.map((s) => s.id), [5]);
  assert.equal(second.body.nextCursor, null);
});
test('unknown song and bad id', async () => {
  assert.equal((await call('PUT', '/999')).status, 404);
  assert.equal((await call('PUT', '/abc')).status, 400);
  assert.equal((await call('DELETE', '/0')).status, 400);
});
test('a blocked delete is not reported as removed', async () => {
  blocked = true;
  const r = await call('DELETE', '/5');
  blocked = false;
  assert.equal(r.status, 500);
});
test('unlike removes it, and repeating is harmless', async () => {
  assert.deepEqual((await call('DELETE', '/5')).body, { liked: false });
  assert.equal((await call('DELETE', '/5')).status, 200);
  assert.deepEqual((await call('GET')).body.items.map((s) => s.id), [7]);
});
