// Runs the routes against a small FAKE Supabase. It does not check the real privacy rules.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const db = { playlists: [], playlist_songs: [], listening_history: [], user_settings: [] };
let nextId = 1;
let blocked = false;
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    if (url.pathname === '/auth/v1/user') return send(200, { id: 'u1', email: 'a@x.com' });
    const table = url.pathname.split('/').pop();
    const q = url.searchParams;
    const matches = (row) => ['id', 'user_id', 'song_id', 'playlist_id'].every((column) => {
      if (!q.has(column)) return true;
      const [op, ...rest] = q.get(column).split('.');
      const value = rest.join('.');
      if (op === 'gt') return row[column] > Number(value);
      if (op === 'lt') return row[column] < Number(value);
      return String(row[column]) === value;
    });
    const single = String(req.headers.accept).includes('vnd.pgrst.object');
    const reply = (status, rows) => {
      const shown = rows.map((r) => (r.song_id
        ? { ...r, songs: { id: r.song_id, title: `Song ${r.song_id}`, genre: null, duration: 61, cover_url: null, artists: null } }
        : r));
      if (!single) return send(status, shown);
      return shown.length ? send(status, shown[0]) : send(406, { code: 'PGRST116', details: 'The result contains 0 rows', message: 'no rows' });
    };
    if (req.method === 'POST') {
      const row = JSON.parse(body);
      if (row.song_id === 999) return send(409, { code: '23503', message: 'foreign key' });
      const saved = { id: nextId++, user_id: 'u1', created_at: 'now', played_at: 'now', ...row };
      db[table].push(saved);
      return reply(201, [saved]);
    }
    let rows = db[table].filter(matches);
    if (req.method === 'PATCH') {
      if (blocked) return reply(200, []);
      rows.forEach((r) => Object.assign(r, JSON.parse(body)));
      return reply(200, rows);
    }
    if (req.method === 'DELETE') {
      if (blocked) return reply(200, []);
      db[table] = db[table].filter((r) => !rows.includes(r));
      return reply(200, rows);
    }
    if (String(q.get('order')).includes('desc')) rows = [...rows].reverse();
    if (q.has('limit')) rows = rows.slice(0, Number(q.get('limit')));
    reply(200, rows);
  });
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/me/`;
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

test('both history routes need sign-in', async () => {
  assert.equal((await call('GET', 'history', undefined, false)).status, 401);
  assert.equal((await call('POST', 'history', { songId: 1 }, false)).status, 401);
});
test('records plays and lists them newest first, in pages', async () => {
  assert.equal((await call('POST', 'history', { songId: 5 })).status, 201);
  await call('POST', 'history', { songId: 7 });
  const first = await call('GET', 'history?limit=1');
  assert.deepEqual(first.body.items.map((s) => s.id), [7]);
  assert.ok(first.body.items[0].playedAt);
  const next = await call('GET', `history?limit=1&cursor=${first.body.nextCursor}`);
  assert.deepEqual(next.body.items.map((s) => s.id), [5]);
});
test('bad input and unknown songs are rejected', async () => {
  for (const body of [{}, { songId: '5' }, { songId: 0 }, { songId: 1.5 }, { songId: 5, userId: 'u2' }]) {
    assert.equal((await call('POST', 'history', body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await call('POST', 'history', { songId: 999 })).status, 404);
});
test('nothing is recorded in a private session', async () => {
  db.user_settings.push({ user_id: 'u1', private_session: true });
  const before = db.listening_history.length;
  const r = await call('POST', 'history', { songId: 5 });
  assert.deepEqual(r.body, { recorded: false });
  assert.equal(db.listening_history.length, before);
});
