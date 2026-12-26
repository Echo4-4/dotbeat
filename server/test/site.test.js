// The API also serves the frontend, but nothing else from the project folder.
const test = require('node:test');
const assert = require('node:assert');

let base, api;
test.before(() => {
  api = require('../dist/app').app.listen(0);
  base = `http://127.0.0.1:${api.address().port}`;
});
test.after(() => api.close());

test('site: serves the page and its files', async () => {
  for (const p of ['/', '/index.html', '/logo.png', '/js/app.js', '/js/pages/auth.js', '/css/style.css']) {
    assert.equal((await fetch(base + p)).status, 200, p);
  }
});
test('site: does not serve server files', async () => {
  for (const p of ['/server/.env', '/server/.env.example', '/server/src/app.ts', '/.git/config', '/js/%2e%2e/server/.env.example', '/js/..%2fserver%2f.env.example', '/CLAUDE.md']) {
    assert.notEqual((await fetch(base + p)).status, 200, p);
  }
});
