// Run by Vercel (see vercel.json): copies the public files to public/ and puts the site's own
// address into the link preview tags, because WhatsApp and others need full addresses.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'public');
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (!host) console.warn('No site address from Vercel: the link preview image may not show.');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of ['logo.png', 'og-image.jpg', 'css', 'js']) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
fs.writeFileSync(path.join(out, 'index.html'), html.replaceAll('content="SITE_URL/', `content="${host ? 'https://' + host : ''}/`));

// The Audius API Key comes from Vercel's Environment Variables, not from the repo. Visitors' browsers send it
// to Audius, so it ends up in the public site: only ever the API Key (40 letters and digits), never the Bearer Token.
const key = (process.env.AUDIUS_API_KEY || '').trim();
const music = path.join(out, 'js', 'music.js');
const empty = 'const AUDIUS_KEY = "";';
if (!key) console.warn('AUDIUS_API_KEY is not set: music plays without a key.');
else if (!/^(0x)?[0-9a-f]{40}$/i.test(key)) throw new Error('AUDIUS_API_KEY does not look like an Audius API Key. Did you paste the Bearer Token? Never put that one on the site.');
else {
  const js = fs.readFileSync(music, 'utf8');
  if (!js.includes(empty)) throw new Error('js/music.js should contain: ' + empty);
  fs.writeFileSync(music, js.replace(empty, `const AUDIUS_KEY = "${key}";`));
}
