// Runs the catalogue routes against a small FAKE Supabase. It does not check the real privacy rules.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const artists = [1, 2, 3].map((id) => ({ id, name: `Artist ${id}`, image_url: null }));
const songs = [
  { id: 1, title: 'Short', genre: 'pop', duration: 222, cover_url: null, artists_id: 1 },
  { id: 2, title: 'Long mix', genre: 'house', duration: 3725, cover_url: null, artists_id: 2 },
  { id: 3, title: null, genre: null, duration: null, cover_url: null, artists_id: 1 },
];

let broken = false;
const seen = [];
const fake = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  seen.push({ url, auth: req.headers.authorization });
  const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
  if (broken) return send(500, { message: 'down' });
  const table = url.pathname.split('/').pop();
  let rows = table === 'artists' ? artists : songs.map((s) => ({ ...s, artists: { id: s.artists_id, name: `Artist ${s.artists_id}` } }));
  const q = url.searchParams;
  for (const column of ['id', 'artists_id']) {
    const [op, value] = (q.get(column) ?? '').split('.');
    if (op === 'gt') rows = rows.filter((r) => r[column] > Number(value));
    if (op === 'eq') rows = rows.filter((r) => r[column] === Number(value));
  }
  if (q.get('limit')) rows = rows.slice(0, Number(q.get('limit')));
  if (String(req.headers.accept).includes('vnd.pgrst.object')) {
    return rows.length ? send(200, rows[0]) : send(406, { code: 'PGRST116', details: 'The result contains 0 rows', message: 'no rows' });
  }
  send(200, rows);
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

const get = async (path) => { const r = await fetch(base + path); return { status: r.status, body: await r.json() }; };

test('artists: pages through with a cursor, without signing in', async () => {
  const first = await get('artists?limit=2');
  assert.equal(first.status, 200);
  assert.deepEqual(first.body.items.map((a) => a.id), [1, 2]);
  assert.equal(first.body.nextCursor, '2');
  const second = await get('artists?limit=2&cursor=2');
  assert.deepEqual(second.body.items.map((a) => a.id), [3]);
  assert.equal(second.body.nextCursor, null);
  assert.equal(seen.at(-1).auth, 'Bearer test'); // the anon key, not a user token
});
test('artists/:id: found and not found', async () => {
  assert.equal((await get('artists/2')).body.artist.name, 'Artist 2');
  const missing = await get('artists/99');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');
});
test('songs: readable duration, no audio url, empty values stay null', async () => {
  const { body } = await get('songs');
  assert.deepEqual(body.items.map((s) => s.durationText), ['3:42', '1:02:05', null]);
  assert.equal(body.items[0].duration, 222);
  assert.equal(body.items[2].title, null);
  assert.ok(!('audioUrl' in body.items[0]));
  assert.ok(!seen.at(-1).url.searchParams.get('select').includes('audio_url'));
});
test('songs: filter by artist', async () => {
  const { body } = await get('songs?artistId=1');
  assert.deepEqual(body.items.map((s) => s.id), [1, 3]);
});
test('songs/:id: found and not found', async () => {
  assert.equal((await get('songs/2')).body.song.artist.name, 'Artist 2');
  assert.equal((await get('songs/99')).status, 404);
});
test('bad input is rejected', async () => {
  for (const path of ['artists?limit=0', 'artists?cursor=abc', 'songs?artistId=-1', 'songs/abc', 'songs?limit=1&limit=2']) {
    const r = await get(path);
    assert.equal(r.status, 400, path);
    assert.equal(r.body.error.code, 'VALIDATION_FAILED', path);
  }
});
test('a database outage gives 503', async () => {
  broken = true;
  const r = await get('songs');
  broken = false;
  assert.equal(r.status, 503);
  assert.equal(r.body.error.code, 'UNAVAILABLE');
});
