// Runs people search and chat against a small FAKE Supabase. It does not check the real privacy rules.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const ME = '00000000-0000-4000-8000-00000000000a', BOLA = '00000000-0000-4000-8000-00000000000b';
const calls = [];
let reply = () => [200, []];
const fake = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    const send = (s, j) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(j)); };
    if (url.pathname === '/auth/v1/user') return send(200, { id: ME, email: 'a@x.com' });
    const call = { method: req.method, path: url.pathname.replace('/rest/v1/', ''), q: url.searchParams, body: body && JSON.parse(body), auth: req.headers.authorization };
    calls.push(call);
    send(...reply(call));
  });
});

let base, api;
test.before(async () => {
  await new Promise((r) => fake.listen(0, r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${fake.address().port}`;
  process.env.SUPABASE_ANON_KEY = 'test';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1`;
});
test.after(() => { api.close(); fake.close(); });
test.beforeEach(() => { calls.length = 0; });

const call = async (method, path, body, signedIn = true) => {
  const r = await fetch(base + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'content-type': 'application/json', ...(signedIn && { cookie: 'dotbeat_access=good' }) },
  });
  return { status: r.status, body: await r.json() };
};
const row = { user_id: BOLA, display_name: 'Bola', handle: 'bola', city: 'Lagos', bio: 'hi', email: 'secret@x.com' };

test('every people and chat route needs sign-in', async () => {
  for (const [m, p] of [['GET', '/users?q=bo'], ['GET', `/users/${BOLA}`], ['GET', '/me/chats'], ['GET', `/me/chats/${BOLA}`],
    ['POST', `/me/chats/${BOLA}`], ['PUT', `/me/chats/${BOLA}/read`]]) {
    assert.equal((await call(m, p, m === 'GET' ? undefined : { body: 'x' }, false)).status, 401, m + p);
  }
  assert.equal(calls.length, 0);
});

test('people search runs as the signed-in user and returns public fields only', async () => {
  reply = () => [200, [row]];
  const r = await call('GET', '/users?q=%20bo%20');
  assert.deepEqual(r.body, { items: [{ id: BOLA, displayName: 'Bola', handle: 'bola', city: 'Lagos' }] });
  assert.equal(calls[0].path, 'rpc/search_profiles');
  assert.deepEqual(calls[0].body, { q: 'bo' });
  assert.equal(calls[0].auth, 'Bearer good');
  for (const q of ['', 'b', 'x'.repeat(41)]) assert.equal((await call('GET', '/users?q=' + q)).status, 400, q);
});

test('one person: found, not found, bad id', async () => {
  reply = () => [200, [row]];
  assert.deepEqual((await call('GET', `/users/${BOLA}`)).body, { user: { id: BOLA, displayName: 'Bola', handle: 'bola', city: 'Lagos', bio: 'hi' } });
  reply = () => [200, []];
  assert.equal((await call('GET', `/users/${BOLA}`)).status, 404);
  assert.equal((await call('GET', '/users/1,or')).status, 400);
});

test('chat list and messages', async () => {
  reply = (c) => c.path === 'rpc/my_chats'
    ? [200, [{ ...row, last_body: 'yo', last_at: 'T', last_mine: false, unread: 2 }]]
    : [200, [{ id: 2, sender_id: ME, body: 'b', created_at: 'T2', read_at: null }, { id: 1, sender_id: BOLA, body: 'a', created_at: 'T1', read_at: 'R' }]];
  assert.deepEqual((await call('GET', '/me/chats')).body.items, [{
    user: { id: BOLA, displayName: 'Bola', handle: 'bola', city: 'Lagos' }, unread: 2, lastMessage: { body: 'yo', createdAt: 'T', mine: false } }]);
  assert.deepEqual((await call('GET', `/me/chats/${BOLA}`)).body.items, [
    { id: 1, mine: false, body: 'a', createdAt: 'T1', readAt: 'R' }, { id: 2, mine: true, body: 'b', createdAt: 'T2', readAt: null }]);
  assert.equal(calls[1].q.get('or'), `(and(sender_id.eq.${ME},recipient_id.eq.${BOLA}),and(sender_id.eq.${BOLA},recipient_id.eq.${ME}))`);
});

test('sending: only the recipient and text reach the database', async () => {
  reply = (c) => [201, { id: 3, sender_id: ME, body: c.body.body, created_at: 'T', read_at: null }];
  const r = await call('POST', `/me/chats/${BOLA}`, { body: '  hello ', sender_id: BOLA, created_at: '2099-01-01' });
  assert.equal(r.status, 201);
  assert.equal(r.body.message.body, 'hello');
  assert.deepEqual(calls[0].body, { recipient_id: BOLA, body: 'hello' });
  for (const body of ['', '   ', 'x'.repeat(1001), 5, undefined]) assert.equal((await call('POST', `/me/chats/${BOLA}`, { body })).status, 400);
  assert.equal((await call('POST', `/me/chats/${ME}`, { body: 'me' })).status, 400);
  reply = () => [409, { code: '23503', message: 'fk' }];
  assert.equal((await call('POST', `/me/chats/${BOLA}`, { body: 'x' })).status, 404);
});

test('marking as read touches only what they sent me', async () => {
  reply = () => [200, []];
  assert.equal((await call('PUT', `/me/chats/${BOLA}/read`, {})).status, 200);
  assert.equal(calls[0].method, 'PATCH');
  assert.equal(calls[0].q.get('sender_id'), `eq.${BOLA}`);
  assert.equal(calls[0].q.get('recipient_id'), `eq.${ME}`);
  assert.deepEqual(Object.keys(calls[0].body), ['read_at']);
});

test('says so plainly while the database part is missing', async () => {
  for (const code of ['PGRST202', 'PGRST205']) {
    reply = () => [404, { code, message: 'missing' }];
    for (const p of ['/users?q=bo', `/users/${BOLA}`, '/me/chats', `/me/chats/${BOLA}`]) {
      const r = await call('GET', p);
      assert.deepEqual([r.status, r.body.error.code], [503, 'NOT_READY'], p);
    }
  }
});

test('checking for new messages does not use up the limit for the rest of the account', async () => {
  reply = () => [200, []];
  const left = async (p) => Number((await fetch(base + p, { headers: { cookie: 'dotbeat_access=good' } })).headers.get('ratelimit-remaining'));
  const before = await left('/me/likes');
  for (let i = 0; i < 5; i++) await call('GET', '/me/chats');
  assert.equal(await left('/me/likes'), before - 1);
});
