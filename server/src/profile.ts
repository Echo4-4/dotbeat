// The signed-in user's profile and settings. Every query runs as that user, so database rules apply.
import { Request, Router } from 'express';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { check } from './catalogue';
import { fail } from './errors';
import { ensureRows, requireUser } from './session';

export const profile = Router();

// A field: its database column, and a function that returns the cleaned value or undefined if invalid.
type Field = [column: string, clean: (v: unknown) => unknown];
type Fields = Record<string, Field>;

const text = (min: number, max: number) => (v: unknown) => {
  if (typeof v !== 'string') return undefined;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : undefined;
};
const oneOf = (...allowed: string[]) => (v: unknown) => (typeof v === 'string' && allowed.includes(v) ? v : undefined);
const bool = (v: unknown) => (typeof v === 'boolean' ? v : undefined);
const handle = (v: unknown) => (typeof v === 'string' && /^[a-z0-9_]{3,20}$/.test(v.toLowerCase()) ? v.toLowerCase() : undefined);

// plan is deliberately missing: it can be read but never changed here.
const PROFILE: Fields = {
  displayName: ['display_name', text(1, 40)],
  handle: ['handle', handle],
  city: ['city', text(0, 40)],
  bio: ['bio', text(0, 160)],
  avatarColor: ['avatar_color', text(0, 30)],
};

const SETTINGS: Fields = {
  theme: ['theme', oneOf('dark', 'light', 'system')],
  audioQuality: ['audio_quality', oneOf('low', 'normal', 'high', 'lossless')],
  crossfade: ['crossfade', (v) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 12 ? v : undefined)],
  language: ['language', oneOf('English', 'Français', 'Yorùbá', 'Español', 'Português')],
  autoplay: ['autoplay', bool],
  normalize: ['normalize', bool],
  explicit: ['explicit', bool],
  gapless: ['gapless', bool],
  dataSaver: ['data_saver', bool],
  privateSession: ['private_session', bool],
  showActivity: ['show_activity', bool],
  publicPlaylists: ['public_playlists', bool],
  shareListening: ['share_listening', bool],
  notifyReleases: ['notify_releases', bool],
  notifyFollows: ['notify_follows', bool],
  notifyEvents: ['notify_events', bool],
  notifyEmail: ['notify_email', bool],
};

// Builds the database update. Anything not listed, including plan and userId, is rejected.
function changes(body: unknown, fields: Fields) {
  if (typeof body !== 'object' || body === null || Array.isArray(body) || Object.keys(body).length === 0) {
    fail(400, 'VALIDATION_FAILED', 'Send at least one field to change.');
  }
  const row: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(fields, key)) fail(400, 'VALIDATION_FAILED', `${key} cannot be changed.`);
    const [column, clean] = fields[key];
    const cleaned = clean(value);
    if (cleaned === undefined) fail(400, 'VALIDATION_FAILED', `${key} is not valid.`);
    row[column] = cleaned;
  }
  return row;
}

type Row = Record<string, unknown>;
type Me = { user: User; token: string; db: SupabaseClient };

const columns = (fields: Fields, extra: string[] = []) => [...Object.values(fields).map(([c]) => c), ...extra].join(',');

const toJson = (row: Row, fields: Fields, extra: Fields = {}) =>
  Object.fromEntries(Object.entries({ ...fields, ...extra }).map(([key, [column]]) => [key, row[column] ?? null]));

// Reads or updates the user's own row. If the row is missing, creates it and tries once more.
async function ownRow(me: Me, table: string, select: string, update?: Row): Promise<Row> {
  const run = async () => {
    const query = update
      ? me.db.from(table).update(update).eq('user_id', me.user.id).select(select)
      : me.db.from(table).select(select).eq('user_id', me.user.id);
    const r = await query.maybeSingle();
    if (r.error?.code === '23505') fail(409, 'HANDLE_TAKEN', 'That handle is already taken.');
    check(r);
    return r.data as Row | null;
  };
  let row = await run();
  if (!row) {
    await ensureRows(me.user, me.token);
    row = await run();
  }
  // Privacy rules can block an update without an error, so "no row" must never look like success.
  if (!row) fail(500, 'UNKNOWN', update ? 'Your changes were not saved.' : 'Your account data could not be loaded.');
  return row;
}

const PLAN: Fields = { plan: ['plan', () => undefined] }; // read only

async function profileRoute(req: Request, update: boolean) {
  const me = await requireUser(req);
  const patch = update ? changes(req.body, PROFILE) : undefined;
  return toJson(await ownRow(me, 'profiles', columns(PROFILE, ['plan']), patch), PROFILE, PLAN);
}

async function settingsRoute(req: Request, update: boolean) {
  const me = await requireUser(req);
  const patch = update ? changes(req.body, SETTINGS) : undefined;
  return toJson(await ownRow(me, 'user_settings', columns(SETTINGS), patch), SETTINGS);
}

profile.get('/me/profile', async (req, res) => { res.json({ profile: await profileRoute(req, false) }); });
profile.patch('/me/profile', async (req, res) => { res.json({ profile: await profileRoute(req, true) }); });
profile.get('/me/settings', async (req, res) => { res.json({ settings: await settingsRoute(req, false) }); });
profile.patch('/me/settings', async (req, res) => { res.json({ settings: await settingsRoute(req, true) }); });
