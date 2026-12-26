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
