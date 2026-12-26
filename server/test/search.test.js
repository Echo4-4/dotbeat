// Runs search against a small FAKE Supabase. It checks the query we send, not the real database.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const seen = [];
const fake = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  seen.push(url);
  const table = url.pathname.split('/').pop();
  const rows = table === 'artists'
    ? [{ id: 1, name: 'Ada', image_url: null }]
    : [1, 2].map((id) => ({ id, title: `Ada song ${id}`, genre: null, duration: 65, cover_url: null, artists: null }));
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify(rows.slice(0, Number(url.searchParams.get('limit')))));
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/search`;
});
test.after(() => { api.close(); fake.close(); });

const get = async (query) => { const r = await fetch(base + query); return { status: r.status, body: await r.json() }; };

test('searches song titles by default, with pages', async () => {
  const r = await get('?q=ada&limit=1');
  assert.equal(r.status, 200);
  assert.equal(r.body.items[0].durationText, '1:05');
  assert.equal(r.body.nextCursor, '1');
  assert.equal(seen.at(-1).searchParams.get('title'), 'ilike.%ada%');
});
test('searches artist names', async () => {
  const r = await get('?q=ada&type=artists');
  assert.equal(r.body.items[0].name, 'Ada');
  assert.equal(seen.at(-1).searchParams.get('name'), 'ilike.%ada%');
});
test('wildcard characters are treated as ordinary text', async () => {
  await get(`?q=${encodeURIComponent('50%_*off')}`);
  assert.equal(seen.at(-1).searchParams.get('title'), 'ilike.%50\\%\\_off%');
});
test('bad input is rejected without querying the database', async () => {
  const before = seen.length;
  for (const q of ['', '?q=', '?q=*', `?q=${'a'.repeat(101)}`, '?q=a&q=b', '?q=a&type=users', '?q=a&limit=0']) {
    const r = await get(q);
    assert.equal(r.status, 400, q);
    assert.equal(r.body.error.code, 'VALIDATION_FAILED', q);
  }
  assert.equal(seen.length, before);
});
