// Runs YouTube search against a FAKE Google. It checks what we ask for and what we pass on, not YouTube itself.
const test = require('node:test');
const assert = require('node:assert');

const real = globalThis.fetch;
let asked = [], reply = null, base, api;
const id = (n) => 'video' + String(n).padStart(6, '0');
const video = (n, o = {}) => ({
  id: id(n),
  snippet: { title: `Song ${n}`, channelTitle: 'Ada', channelId: 'UCada', publishedAt: '2025-01-02T00:00:00Z', liveBroadcastContent: o.live ?? 'none', thumbnails: { medium: { url: 'https://i.ytimg.com/m.jpg' } } },
  contentDetails: { duration: o.duration ?? 'PT3M5S', contentRating: o.adult ? { ytRating: 'ytAgeRestricted' } : {} },
  status: { embeddable: o.embeddable ?? true, privacyStatus: o.privacy ?? 'public', madeForKids: !!o.kids },
  statistics: { viewCount: '1200' },
});
let videos = {};
globalThis.fetch = async (url, init) => {
  const u = new URL(url);
  if (u.hostname !== 'www.googleapis.com') return real(url, init);
  asked.push({ u, key: init.headers['X-Goog-Api-Key'] });
  if (reply) return reply();
  const items = u.pathname.endsWith('/search') ? Object.keys(videos).map((videoId) => ({ id: { videoId } }))
    : u.searchParams.get('id').split(',').map((x) => videos[x]).filter(Boolean);
  return Response.json({ items });
};
const google = (status, reason) => () => Response.json({ error: { message: 'project 123 secret-key', errors: [{ reason }] } }, { status });

test.before(() => {
  process.env.YOUTUBE_API_KEY = 'secret-key';
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}/api/v1/youtube/`;
});
test.after(() => { api.close(); globalThis.fetch = real; });
test.beforeEach(() => { asked = []; reply = null; videos = { [id(1)]: video(1), [id(2)]: video(2) }; });
const get = async (path) => { const r = await fetch(base + path); return { status: r.status, cache: r.headers.get('cache-control'), body: await r.json() }; };

test('youtube: finds music videos that may play on other sites', async () => {
  const r = await get('search?q=Davido');
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.items[0], { id: id(1), title: 'Song 1', channel: 'Ada', channelId: 'UCada', seconds: 185, image: 'https://i.ytimg.com/m.jpg', publishedAt: '2025-01-02T00:00:00Z', views: 1200 });
  const s = asked[0].u.searchParams;
  assert.deepEqual([s.get('type'), s.get('videoCategoryId'), s.get('videoEmbeddable'), s.get('videoSyndicated')], ['video', '10', 'true', 'true']);
  assert.equal(asked[0].key, 'secret-key');
  assert.ok(!asked[0].u.href.includes('secret-key'), 'the key is not in the address');
  assert.match(r.cache, /s-maxage=21600/);
});
test('youtube: the same search again does not use up another one', async () => {
  await get('search?q=wizkid'); const n = asked.length;
  assert.equal((await get('search?q=%20WizKid%20')).body.items.length, 2);
  assert.equal(asked.length, n);
});
test('youtube: leaves out videos that cannot play here', async () => {
  videos = Object.fromEntries([video(1), video(2, { embeddable: false }), video(3, { privacy: 'private' }), video(4, { live: 'live' }), video(5, { adult: true }), video(6, { kids: true }), video(7, { duration: 'P0D' }), video(8, { duration: 'PT1H0M2S' })].map((v) => [v.id, v]));
  const r = await get('search?q=mixed');
  assert.deepEqual(r.body.items.map((v) => [v.id, v.seconds]), [[id(1), 185], [id(8), 3602]]);
});
test('youtube: looks up saved videos and skips deleted ones', async () => {
  const r = await get(`videos?ids=${id(2)},${id(9)},${id(1)}`);
  assert.deepEqual(r.body.items.map((v) => v.id), [id(1), id(2)]);
});
test('youtube: rejects bad input without asking Google', async () => {
  for (const p of ['search', 'search?q=a', 'search?q=' + 'x'.repeat(81), 'search?q=ab&q=cd', 'videos', 'videos?ids=short', 'videos?ids=../../secret', 'videos?ids=' + Array.from({ length: 51 }, (_, i) => id(i)).join(',')]) {
    const r = await get(p); assert.equal(r.status, 400, p); assert.equal(r.body.error.code, 'VALIDATION_FAILED');
  }
  assert.equal(asked.length, 0);
});
test('youtube: says so when the daily searches are used up, and does not remember it', async () => {
  reply = google(403, 'quotaExceeded');
  const r = await get('search?q=limit');
  assert.equal(r.status, 503); assert.equal(r.body.error.code, 'YOUTUBE_LIMIT'); assert.equal(r.cache, null);
  reply = google(429, 'rateLimitExceeded');
  assert.equal((await get('search?q=limit')).body.error.code, 'YOUTUBE_LIMIT');
  reply = null;
  assert.equal((await get('search?q=limit')).status, 200);
});
test('youtube: a wrong key, an outage or no key gives a clear message and leaks nothing', async () => {
  reply = google(400, 'badRequest');
  const bad = await get('search?q=wrong key');
  assert.equal(bad.body.error.code, 'NOT_READY'); assert.ok(!JSON.stringify(bad.body).includes('secret-key'));
  reply = () => { throw new Error('down'); };
  assert.equal((await get('search?q=down')).body.error.code, 'UNAVAILABLE');
  delete process.env.YOUTUBE_API_KEY; reply = null; asked = [];
  assert.equal((await get('search?q=no key')).body.error.code, 'NOT_READY');
  assert.equal(asked.length, 0);
  process.env.YOUTUBE_API_KEY = 'secret-key';
});
test('youtube: one visitor cannot use up everyone\'s searches', async () => {
  let last; for (let i = 0; i < 21; i++) last = await get('search?q=again');
  assert.equal(last.status, 429); assert.equal(last.body.error.code, 'RATE_LIMITED');
});
