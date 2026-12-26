// One-to-one chat. Messages disappear after 24 hours: the database hides them, then deletes them.
import { Router } from 'express';
import { fail } from './errors';
import { checkReady, person, PersonRow, userId } from './people';
import { requireUser } from './session';

export const chats = Router();

const COLUMNS = 'id,sender_id,body,created_at,read_at';
type MessageRow = { id: number; sender_id: string; body: string; created_at: string; read_at: string | null };
type ChatRow = PersonRow & { last_body: string; last_at: string; last_mine: boolean; unread: number };

const message = (m: MessageRow, me: string) => ({
  id: m.id, mine: m.sender_id === me, body: m.body, createdAt: m.created_at, readAt: m.read_at,
});

chats.get('/me/chats', async (req, res) => {
  const { db } = await requireUser(req);
  const r = await db.rpc('my_chats');
  checkReady(r);
  res.json({ items: ((r.data ?? []) as ChatRow[]).map((c) => ({
    user: person(c), unread: Number(c.unread),
    lastMessage: { body: c.last_body, createdAt: c.last_at, mine: c.last_mine },
  })) });
});

// The newest 100 messages, oldest first.
chats.get('/me/chats/:userId', async (req, res) => {
  const { user, db } = await requireUser(req);
  const other = userId(req.params.userId);
  const r = await db.from('direct_messages').select(COLUMNS)
    .or(`and(sender_id.eq.${user.id},recipient_id.eq.${other}),and(sender_id.eq.${other},recipient_id.eq.${user.id})`)
    .order('id', { ascending: false }).limit(100);
  checkReady(r);
  res.json({ items: ((r.data ?? []) as MessageRow[]).reverse().map((m) => message(m, user.id)) });
});

chats.post('/me/chats/:userId', async (req, res) => {
  const { user, db } = await requireUser(req);
  const other = userId(req.params.userId);
  if (other === user.id) fail(400, 'VALIDATION_FAILED', "You can't message yourself.");
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
  if (!body || body.length > 1000) fail(400, 'VALIDATION_FAILED', 'A message needs 1 to 1000 characters.');
  // The database fills in the sender and the time.
  const r = await db.from('direct_messages').insert({ recipient_id: other, body }).select(COLUMNS).single();
  if (r.error?.code === '23503') fail(404, 'NOT_FOUND', 'This person was not found.');
  checkReady(r);
  res.status(201).json({ message: message(r.data as MessageRow, user.id) });
});

chats.put('/me/chats/:userId/read', async (req, res) => {
  const { user, db } = await requireUser(req);
  const r = await db.from('direct_messages').update({ read_at: new Date().toISOString() })
    .eq('sender_id', userId(req.params.userId)).eq('recipient_id', user.id).is('read_at', null);
  checkReady(r);
  res.json({ read: true });
});
