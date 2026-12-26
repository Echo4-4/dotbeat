// Read-only artists and songs. Public: visitors browse with the anon key, so database privacy rules apply.
import { Router } from 'express';
import { fail } from './errors';
import { supabase } from './supabase';

export const catalogue = Router();

export const ARTIST_COLUMNS = 'id,name,image_url';
// audio_url is left out on purpose: playback waits for licensed audio and private storage.
export const SONG_COLUMNS = 'id,title,genre,duration,cover_url,artists(id,name)';

export type ArtistRow = { id: number; name: string | null; image_url: string | null };
export type SongRow = {
  id: number; title: string | null; genre: string | null; duration: number | null;
  cover_url: string | null; artists: { id: number; name: string | null } | null;
};

// 222 -> "3:42", 3725 -> "1:02:05"
function durationText(total: number | null) {
  if (total === null) return null;
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export const artist = (a: ArtistRow) => ({ id: a.id, name: a.name, imageUrl: a.image_url });
export const song = (s: SongRow) => ({
  id: s.id, title: s.title, genre: s.genre,
  duration: s.duration, durationText: durationText(s.duration), // duration is in seconds
  coverUrl: s.cover_url, artist: s.artists,
});

export function positiveInt(value: unknown, name: string) {
  if (typeof value !== 'string' || !/^[1-9]\d{0,14}$/.test(value)) {
    fail(400, 'VALIDATION_FAILED', `${name} must be a positive whole number.`);
  }
  return Number(value);
}

// Keyset pagination on id: stays fast and does not skip rows when new ones are added.
export function page(query: Record<string, unknown>) {
  const limit = query.limit === undefined ? 20 : Math.min(positiveInt(query.limit, 'limit'), 50);
  const after = query.cursor === undefined ? 0 : positiveInt(query.cursor, 'cursor');
  return { limit, after };
}

export function check(r: { error: { code?: string; message: string } | null; status: number }) {
  if (!r.error) return;
  console.error('catalogue', r.status, r.error.code, r.error.message);
  if (!r.status || r.status >= 500) fail(503, 'UNAVAILABLE', 'The service is not responding. Try again shortly.');
  fail(500, 'UNKNOWN', 'Something went wrong. Please try again.');
}

// One extra row is fetched to find out whether there is a next page.
export function toPage<R extends { id: number }, T>(rows: R[], limit: number, map: (r: R) => T) {
  const shown = rows.slice(0, limit);
  return {
    items: shown.map(map),
    nextCursor: rows.length > limit ? String(shown[shown.length - 1].id) : null,
  };
}

catalogue.get('/artists', async (req, res) => {
  const { limit, after } = page(req.query);
  const r = await supabase().from('artists').select(ARTIST_COLUMNS).gt('id', after).order('id').limit(limit + 1);
  check(r);
  res.json(toPage((r.data ?? []) as ArtistRow[], limit, artist));
});

catalogue.get('/artists/:id', async (req, res) => {
  const id = positiveInt(req.params.id, 'id');
  const r = await supabase().from('artists').select(ARTIST_COLUMNS).eq('id', id).maybeSingle();
  check(r);
  if (!r.data) fail(404, 'NOT_FOUND', 'Artist not found.');
  res.json({ artist: artist(r.data as ArtistRow) });
});

catalogue.get('/songs', async (req, res) => {
  const { limit, after } = page(req.query);
  let query = supabase().from('songs').select(SONG_COLUMNS).gt('id', after).order('id').limit(limit + 1);
  if (req.query.artistId !== undefined) query = query.eq('artists_id', positiveInt(req.query.artistId, 'artistId'));
  const r = await query;
  check(r);
  res.json(toPage((r.data ?? []) as unknown as SongRow[], limit, song));
});

catalogue.get('/songs/:id', async (req, res) => {
  const id = positiveInt(req.params.id, 'id');
  const r = await supabase().from('songs').select(SONG_COLUMNS).eq('id', id).maybeSingle();
  check(r);
  if (!r.data) fail(404, 'NOT_FOUND', 'Song not found.');
  res.json({ song: song(r.data as unknown as SongRow) });
});
