const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

let server, port;
test.before(async () => {
  server = require('../dist/app').app.listen(0);
  await new Promise((r) => server.once('listening', r));
  port = server.address().port;
});
test.after(() => server.close());

// http.request sends the path as written, so "../" tricks are really tested.
const status = (path) => new Promise((resolve, reject) => {
  http.get({ port, path }, (res) => { res.resume(); resolve(res.statusCode); }).on('error', reject);
});

test('serves the frontend', async () => {
  for (const p of ['/', '/index.html', '/css/style.css', '/js/app.js', '/js/pages/auth.js', '/logo.png']) {
    assert.equal(await status(p), 200, p);
  }
});
test('never serves server files or secrets', async () => {
  const paths = ['/server/.env', '/server/.env.example', '/server/src/app.ts', '/README.md', '/.gitignore',
    '/database/schema.sql', '/js/../server/package.json', '/js/%2e%2e/server/package.json', '/css/..%2fserver%2fpackage.json'];
  for (const p of paths) assert.notEqual(await status(p), 200, p);
});
