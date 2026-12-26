// The signed-in user's playlists. Every query runs as that user and also filters on their id,
// and ownership is checked before anything changes. Songs keep the order they were added in.
import { Request, Router } from 'express';
import { check, page, positiveInt, song, SONG_COLUMNS, SongRow, toPage } from './catalogue';
import { fail } from './errors';
import { requireUser } from './session';

export const playlists = Router();

const COLUMNS = 'id,name,created_at';
type PlaylistRow = { id: number; name: string; created_at: string };
type EntryRow = { id: number; created_at: string; songs: SongRow | null };

const playlist = (p: PlaylistRow) => ({ id: p.id, name: p.name, createdAt: p.created_at });

// Only a name can be set. Anything else, including userId, is rejected.
function nameFrom(body: unknown) {
  const b = body as Record<string, unknown> | undefined;
  const name = typeof b?.name === 'string' ? b.name.trim() : '';
  if (!b || Object.keys(b).some((k) => k !== 'name') || !name || name.length > 100) {
    fail(400, 'VALIDATION_FAILED', 'Send a name of 1 to 100 characters.');
  }
  return name;
}

// Signed in and the playlist is yours. Someone else's playlist looks the same as a missing one.
async function owned(req: Request) {
  const { user, db } = await requireUser(req);
  const id = positiveInt(req.params.id, 'id');
  const r = await db.from('playlists').select(COLUMNS).eq('id', id).eq('user_id', user.id).maybeSingle();
  check(r);
  if (!r.data) fail(404, 'NOT_FOUND', 'Playlist not found.');
  return { user, db, id, row: r.data as PlaylistRow };
}

playlists.get('/me/playlists', async (req, res) => {
  const { user, db } = await requireUser(req);
  const { limit, after } = page(req.query);
  let query = db.from('playlists').select(COLUMNS).eq('user_id', user.id).order('id', { ascending: false }).limit(limit + 1);
  if (after) query = query.lt('id', after);
  const r = await query;
  check(r);
  res.json(toPage((r.data ?? []) as PlaylistRow[], limit, playlist));
});

playlists.post('/me/playlists', async (req, res) => {
  const { db } = await requireUser(req);
  const name = nameFrom(req.body);
  const r = await db.from('playlists').insert({ name }).select(COLUMNS).single(); // the database fills in user_id
  check(r);
  res.status(201).json({ playlist: playlist(r.data as PlaylistRow) });
});

playlists.get('/me/playlists/:id', async (req, res) => {
  res.json({ playlist: playlist((await owned(req)).row) });
});

playlists.patch('/me/playlists/:id', async (req, res) => {
  const { user, db, id } = await owned(req);
  const name = nameFrom(req.body);
  const r = await db.from('playlists').update({ name }).eq('id', id).eq('user_id', user.id).select(COLUMNS).maybeSingle();
  check(r);
  // Privacy rules can block a change without an error, so "no row" is not success.
  if (!r.data) fail(500, 'UNKNOWN', 'Your changes were not saved.');
  res.json({ playlist: playlist(r.data as PlaylistRow) });
});

playlists.delete('/me/playlists/:id', async (req, res) => {
  const { user, db, id } = await owned(req);
  // The songs go first, because the database will not delete a playlist that still has entries.
  check(await db.from('playlist_songs').delete().eq('playlist_id', id).eq('user_id', user.id));
  const r = await db.from('playlists').delete().eq('id', id).eq('user_id', user.id).select('id');
  check(r);
  if (!r.data?.length) fail(500, 'UNKNOWN', 'The playlist could not be deleted.');
  res.json({ deleted: true });
});

playlists.get('/me/playlists/:id/songs', async (req, res) => {
  const { user, db, id } = await owned(req);
  const { limit, after } = page(req.query);
  const r = await db.from('playlist_songs').select(`id,created_at,songs(${SONG_COLUMNS})`)
    .eq('playlist_id', id).eq('user_id', user.id).gt('id', after).order('id').limit(limit + 1);
  check(r);
  const result = toPage((r.data ?? []) as unknown as EntryRow[], limit,
    (e) => (e.songs ? { ...song(e.songs), addedAt: e.created_at } : null));
  res.json({ ...result, items: result.items.filter(Boolean) });
});

async function entry(req: Request) {
  const mine = await owned(req);
  const songId = positiveInt(req.params.songId, 'songId');
  const find = async () => {
    const r = await mine.db.from('playlist_songs').select('id')
      .eq('playlist_id', mine.id).eq('user_id', mine.user.id).eq('song_id', songId).limit(1);
    check(r);
    return Boolean(r.data?.length);
  };
  return { ...mine, songId, find };
}

playlists.put('/me/playlists/:id/songs/:songId', async (req, res) => {
  const { db, id, songId, find } = await entry(req);
  if (!(await find())) {
    const r = await db.from('playlist_songs').insert({ playlist_id: id, song_id: songId });
    if (r.error?.code === '23503') fail(404, 'NOT_FOUND', 'Song not found.');
    if (r.error?.code !== '23505') check(r);
  }
  res.json({ inPlaylist: true });
});

playlists.delete('/me/playlists/:id/songs/:songId', async (req, res) => {
  const { user, db, id, songId, find } = await entry(req);
  const r = await db.from('playlist_songs').delete()
    .eq('playlist_id', id).eq('user_id', user.id).eq('song_id', songId).select('id');
  check(r);
  if (!r.data?.length && (await find())) fail(500, 'UNKNOWN', 'The song could not be removed.');
  res.json({ inPlaylist: false });
});
