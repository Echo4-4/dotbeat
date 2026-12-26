// What the signed-in user has played. A play is recorded as soon as a song starts.
// There is no editing or deleting of plays.
import { Router } from 'express';
import { check, page, song, SONG_COLUMNS, SongRow, toPage } from './catalogue';
import { fail } from './errors';
import { requireUser } from './session';

export const history = Router();

type PlayRow = { id: number; played_at: string; songs: SongRow | null };

history.get('/me/history', async (req, res) => {
  const { user, db } = await requireUser(req);
  const { limit, after } = page(req.query);
  let query = db.from('listening_history').select(`id,played_at,songs(${SONG_COLUMNS})`)
    .eq('user_id', user.id).order('id', { ascending: false }).limit(limit + 1);
  if (after) query = query.lt('id', after);
  const r = await query;
  check(r);
  const result = toPage((r.data ?? []) as unknown as PlayRow[], limit,
    (p) => (p.songs ? { ...song(p.songs), playedAt: p.played_at } : null));
  res.json({ ...result, items: result.items.filter(Boolean) });
});

history.post('/me/history', async (req, res) => {
  const { user, db } = await requireUser(req);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const songId = body.songId;
  if (Object.keys(body).some((k) => k !== 'songId') || !Number.isSafeInteger(songId) || (songId as number) < 1) {
    fail(400, 'VALIDATION_FAILED', 'Send songId as a positive whole number.');
  }
  // Nothing is recorded in a private session. If the setting can't be read, don't record either.
  const settings = await db.from('user_settings').select('private_session').eq('user_id', user.id).maybeSingle();
  check(settings);
  if (settings.data?.private_session) {
    res.json({ recorded: false });
    return;
  }
  const r = await db.from('listening_history').insert({ song_id: songId }); // the database fills in user_id and time
  if (r.error?.code === '23503') fail(404, 'NOT_FOUND', 'Song not found.');
  check(r);
  res.status(201).json({ recorded: true });
});
