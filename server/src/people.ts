// Finding other people. Database functions decide which fields are public, so an email can never leak from here.
import { Router } from 'express';
import { check } from './catalogue';
import { fail } from './errors';
import { requireUser } from './session';

export const people = Router();

export type PersonRow = { user_id: string; display_name: string | null; handle: string | null; city: string | null; bio?: string | null };
// avatar_color is left out on purpose: it is free text that someone else wrote.
export const person = (p: PersonRow) => ({
  id: p.user_id, displayName: p.display_name || 'DotBeat user', handle: p.handle, city: p.city,
});

export function userId(value: unknown) {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value)) {
    fail(400, 'VALIDATION_FAILED', 'That is not a valid user id.');
  }
  return value as string;
}

// The table and functions are added by the database team (database/requests). Say so plainly until they exist.
const MISSING = ['PGRST202', 'PGRST205', '42P01', '42883'];
export function checkReady(r: Parameters<typeof check>[0]) {
  if (r.error?.code && MISSING.includes(r.error.code)) {
    fail(503, 'NOT_READY', "People and chat aren't switched on yet. Please try again later.");
  }
  check(r);
}

people.get('/users', async (req, res) => {
  const { db } = await requireUser(req);
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2 || q.length > 40) fail(400, 'VALIDATION_FAILED', 'Search needs 2 to 40 characters.');
  const r = await db.rpc('search_profiles', { q });
  checkReady(r);
  res.json({ items: ((r.data ?? []) as PersonRow[]).map(person) });
});

people.get('/users/:id', async (req, res) => {
  const { db } = await requireUser(req);
  const r = await db.rpc('public_profile', { id: userId(req.params.id) });
  checkReady(r);
  const row = ((r.data ?? []) as PersonRow[])[0];
  if (!row) fail(404, 'NOT_FOUND', 'This person was not found.');
  res.json({ user: { ...person(row), bio: row.bio ?? null } });
});
