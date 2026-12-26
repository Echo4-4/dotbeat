// Finds music videos on YouTube. The Google key stays on the server. Playing happens in YouTube's own player (js/video.js).
// Google allows about 100 searches a day for the whole site, so answers are kept for a few hours, here and in Vercel's
// cache. YouTube's rules allow keeping them for up to 30 days, never longer.
import { Response, Router } from 'express';
import { fail } from './errors';

export const youtube = Router();

const KEEP_SECONDS = 6 * 60 * 60;
const kept = new Map<string, { until: number; items: Video[] }>();

type Video = {
  id: string; title: string; channel: string; channelId: string; seconds: number;
  image: string; publishedAt: string; views: number;
};
type Thumb = { url: string };
type Row = {
  id: string;
  snippet: { title: string; channelTitle: string; channelId: string; publishedAt: string; liveBroadcastContent: string; thumbnails: Record<string, Thumb | undefined> };
  contentDetails: { duration: string; contentRating?: { ytRating?: string } };
  status: { embeddable: boolean; privacyStatus: string; madeForKids?: boolean };
  statistics?: { viewCount?: string };
};

async function google<T>(path: string, params: Record<string, string>): Promise<T[]> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) fail(503, 'NOT_READY', "YouTube isn't switched on yet.");
  let r: globalThis.Response, body;
  try {
    r = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${new URLSearchParams(params)}`, {
      headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(8000),
    });
    body = await r.json() as { items?: T[]; error?: { message?: string; errors?: { reason?: string }[] } };
  } catch {
    return fail(503, 'UNAVAILABLE', "YouTube isn't responding. Try again shortly.");
  }
  if (r.ok) return body.items ?? [];
  const reason = body.error?.errors?.[0]?.reason ?? '';
  console.error('YouTube error', r.status, reason); // the reason only: Google's message can contain project details
  if (r.status === 429 || /quota|limitExceeded/i.test(reason)) {
    fail(503, 'YOUTUBE_LIMIT', "Today's YouTube searches are used up. They come back tomorrow.");
  }
  if (r.status === 400 || r.status === 401 || r.status === 403) fail(503, 'NOT_READY', "YouTube isn't set up correctly yet.");
  return fail(503, 'UNAVAILABLE', "YouTube isn't responding. Try again shortly.");
}

// "PT1H2M3S" -> 3723
function seconds(iso: string) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  return m ? Number(m[1] ?? 0) * 86400 + Number(m[2] ?? 0) * 3600 + Number(m[3] ?? 0) * 60 + Number(m[4] ?? 0) : 0;
}

// Leaves out what can't play on another site: private, live, age-restricted, or closed to embedding.
// Videos made for children have extra privacy rules, so they are left out too.
const playable = (v: Row) => v.status.embeddable && v.status.privacyStatus !== 'private' && !v.status.madeForKids
  && v.snippet.liveBroadcastContent === 'none' && v.contentDetails.contentRating?.ytRating !== 'ytAgeRestricted'
  && seconds(v.contentDetails.duration) > 0;

async function details(ids: string[]): Promise<Video[]> {
  if (!ids.length) return [];
  const rows = await google<Row>('videos', { part: 'snippet,contentDetails,status,statistics', id: ids.join(','), maxResults: '50' });
  const byId = new Map(rows.filter(playable).map((v) => [v.id, v]));
  return ids.flatMap((id) => {
    const v = byId.get(id); if (!v) return [];
    const t = v.snippet.thumbnails;
    return [{
      id, title: v.snippet.title, channel: v.snippet.channelTitle, channelId: v.snippet.channelId,
      seconds: seconds(v.contentDetails.duration), image: (t.medium ?? t.high ?? t.default)?.url ?? '',
      publishedAt: v.snippet.publishedAt, views: Number(v.statistics?.viewCount ?? 0),
    }];
  });
}

async function answer(res: Response, name: string, find: () => Promise<Video[]>) {
  const now = Date.now(), had = kept.get(name);
  const items = had && had.until > now ? had.items : await find();
  if (!had || had.until <= now) {
    kept.delete(name);
    if (kept.size >= 300) kept.delete(kept.keys().next().value as string); // the oldest
    kept.set(name, { until: now + KEEP_SECONDS * 1000, items });
  }
  res.set('Cache-Control', `public, max-age=0, s-maxage=${KEEP_SECONDS}`);
  res.json({ items });
}

youtube.get('/youtube/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().replace(/\s+/g, ' ').toLowerCase() : '';
  if (q.length < 2 || q.length > 80) fail(400, 'VALIDATION_FAILED', 'Search needs 2 to 80 characters.');
  await answer(res, 'q:' + q, async () => {
    const found = await google<{ id: { videoId?: string } }>('search', {
      part: 'id', type: 'video', videoCategoryId: '10', videoEmbeddable: 'true', videoSyndicated: 'true', // 10 = music
      safeSearch: 'moderate', maxResults: '30', q,
    });
    return details(found.flatMap((x) => x.id.videoId ?? []));
  });
});

// Titles and pictures of saved videos: only ids are saved on people's devices.
youtube.get('/youtube/videos', async (req, res) => {
  const ids = typeof req.query.ids === 'string' ? [...new Set(req.query.ids.split(','))].sort() : [];
  if (!ids.length || ids.length > 50 || !ids.every((id) => /^[\w-]{11}$/.test(id))) {
    fail(400, 'VALIDATION_FAILED', 'ids must be 1 to 50 YouTube video ids.');
  }
  await answer(res, 'v:' + ids, () => details(ids));
});
