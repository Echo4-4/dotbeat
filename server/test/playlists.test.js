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

// A playlist that belongs to someone else.
db.playlists.push({ id: 500, user_id: 'u2', name: 'Not yours', created_at: 'now' });

test('every playlist route needs sign-in', async () => {
  for (const [method, path] of [['GET', ''], ['POST', ''], ['GET', '/1'], ['PATCH', '/1'], ['DELETE', '/1'], ['GET', '/1/songs'], ['PUT', '/1/songs/1'], ['DELETE', '/1/songs/1']]) {
    assert.equal((await call(method, `playlists${path}`, undefined, false)).status, 401, `${method} ${path}`);
  }
});
test('create, view, rename and list', async () => {
  const made = await call('POST', 'playlists', { name: ' Road ' });
  assert.equal(made.status, 201);
  assert.equal(made.body.playlist.name, 'Road');
  const id = made.body.playlist.id;
  assert.equal((await call('GET', `playlists/${id}`)).body.playlist.name, 'Road');
  assert.equal((await call('PATCH', `playlists/${id}`, { name: 'Night' })).body.playlist.name, 'Night');
  assert.deepEqual((await call('GET', 'playlists')).body.items.map((p) => p.name), ['Night']);
});
test('bad names and userId are rejected', async () => {
  for (const body of [{}, { name: ' ' }, { name: 'a'.repeat(101) }, { name: 'x', userId: 'u2' }]) {
    assert.equal((await call('POST', 'playlists', body)).status, 400, JSON.stringify(body));
  }
});
test("someone else's playlist cannot be seen or changed", async () => {
  for (const [method, path, body] of [['GET', ''], ['PATCH', '', { name: 'x' }], ['DELETE', ''], ['GET', '/songs'], ['PUT', '/songs/1'], ['DELETE', '/songs/1']]) {
    assert.equal((await call(method, `playlists/500${path}`, body)).status, 404, `${method} ${path}`);
  }
  assert.equal(db.playlists.find((p) => p.id === 500).name, 'Not yours');
  assert.equal(db.playlist_songs.length, 0);
});
test('add, list in order, and remove songs', async () => {
  const { id } = (await call('POST', 'playlists', { name: 'Mix' })).body.playlist;
  await call('PUT', `playlists/${id}/songs/5`);
  await call('PUT', `playlists/${id}/songs/5`);
  await call('PUT', `playlists/${id}/songs/7`);
  assert.equal(db.playlist_songs.length, 2);
  const first = await call('GET', `playlists/${id}/songs?limit=1`);
  assert.deepEqual(first.body.items.map((s) => s.id), [5]);
  const next = await call('GET', `playlists/${id}/songs?limit=1&cursor=${first.body.nextCursor}`);
  assert.deepEqual(next.body.items.map((s) => s.id), [7]);
  assert.equal((await call('PUT', `playlists/${id}/songs/999`)).status, 404);
  assert.equal((await call('DELETE', `playlists/${id}/songs/5`)).body.inPlaylist, false);
  assert.deepEqual(db.playlist_songs.map((e) => e.song_id), [7]);
});
test('blocked changes are not reported as success, and delete removes the songs', async () => {
  const { id } = (await call('POST', 'playlists', { name: 'Gone' })).body.playlist;
  await call('PUT', `playlists/${id}/songs/3`);
  blocked = true;
  assert.equal((await call('PATCH', `playlists/${id}`, { name: 'y' })).status, 500);
  assert.equal((await call('DELETE', `playlists/${id}/songs/3`)).status, 500);
  blocked = false;
  assert.equal((await call('DELETE', `playlists/${id}`)).body.deleted, true);
  assert.ok(!db.playlist_songs.some((e) => e.playlist_id === id));
  assert.equal((await call('GET', `playlists/${id}`)).status, 404);
});
