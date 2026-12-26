// The signed-in user's liked songs. Every query runs as that user and also filters on their id.
import { Router } from 'express';
import { check, page, positiveInt, song, SONG_COLUMNS, SongRow, toPage } from './catalogue';
import { fail } from './errors';
import { requireUser } from './session';

export const likes = Router();

type LikeRow = { id: number; created_at: string; songs: SongRow | null };

// Newest first. The cursor is the id of the last like shown.
likes.get('/me/likes', async (req, res) => {
  const { user, db } = await requireUser(req);
  const { limit, after } = page(req.query);
  let query = db.from('liked_songs').select(`id,created_at,songs(${SONG_COLUMNS})`)
    .eq('user_id', user.id).order('id', { ascending: false }).limit(limit + 1);
  if (after) query = query.lt('id', after);
  const r = await query;
  check(r);
  const result = toPage((r.data ?? []) as unknown as LikeRow[], limit,
    (l) => (l.songs ? { ...song(l.songs), likedAt: l.created_at } : null));
  res.json({ ...result, items: result.items.filter(Boolean) }); // skip songs the user can no longer see
});

async function userAndSong(req: Parameters<typeof requireUser>[0]) {
  const { user, db } = await requireUser(req);
  const songId = positiveInt(req.params.songId, 'songId');
  const find = async () => {
    const r = await db.from('liked_songs').select('id').eq('user_id', user.id).eq('song_id', songId).limit(1);
    check(r);
    return Boolean(r.data?.length);
  };
  return { user, db, songId, find };
}

likes.put('/me/likes/:songId', async (req, res) => {
  const { db, songId, find } = await userAndSong(req);
  if (!(await find())) {
    const r = await db.from('liked_songs').insert({ song_id: songId }); // the database fills in user_id
    if (r.error?.code === '23503') fail(404, 'NOT_FOUND', 'Song not found.');
    if (r.error?.code !== '23505') check(r); // 23505: already liked
  }
  res.json({ liked: true });
});

likes.delete('/me/likes/:songId', async (req, res) => {
  const { user, db, songId, find } = await userAndSong(req);
  const r = await db.from('liked_songs').delete().eq('user_id', user.id).eq('song_id', songId).select('id');
  check(r);
  // Privacy rules can block a delete without an error, so confirm the like is really gone.
  if (!r.data?.length && (await find())) fail(500, 'UNKNOWN', 'The song could not be removed.');
  res.json({ liked: false });
});
