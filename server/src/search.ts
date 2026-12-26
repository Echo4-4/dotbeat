// Search songs by title or artists by name. Public, like the catalogue.
import { Router } from 'express';
import { artist, ARTIST_COLUMNS, ArtistRow, check, page, song, SONG_COLUMNS, SongRow, toPage } from './catalogue';
import { fail } from './errors';
import { supabase } from './supabase';

export const search = Router();

// Turns what the user typed into a "contains" pattern.
// % and _ are wildcards, so they are escaped. PostgREST also treats * as a wildcard and cannot escape it, so it is removed.
function pattern(q: unknown) {
  const term = typeof q === 'string' ? q.replace(/\*/g, '').trim() : '';
  if (!term || term.length > 100) fail(400, 'VALIDATION_FAILED', 'Search needs 1 to 100 characters.');
  return `%${term.replace(/[\\%_]/g, '\\$&')}%`;
}

search.get('/search', async (req, res) => {
  const type = req.query.type ?? 'songs';
  if (type !== 'songs' && type !== 'artists') fail(400, 'VALIDATION_FAILED', 'type must be songs or artists.');
  const match = pattern(req.query.q);
  const { limit, after } = page(req.query);

  if (type === 'artists') {
    const r = await supabase().from('artists').select(ARTIST_COLUMNS)
      .ilike('name', match).gt('id', after).order('id').limit(limit + 1);
    check(r);
    res.json(toPage((r.data ?? []) as ArtistRow[], limit, artist));
  } else {
    const r = await supabase().from('songs').select(SONG_COLUMNS)
      .ilike('title', match).gt('id', after).order('id').limit(limit + 1);
    check(r);
    res.json(toPage((r.data ?? []) as unknown as SongRow[], limit, song));
  }
});
