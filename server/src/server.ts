import { app } from './app';

for (const k of ['SUPABASE_URL', 'SUPABASE_ANON_KEY']) {
  if (!process.env[k]) throw new Error(`Missing ${k}. Copy .env.example to .env and fill it in.`);
}
const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => console.log(`DotBeat API listening on :${PORT}`));
