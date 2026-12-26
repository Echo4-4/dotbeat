-- REQUEST FOR THE DATABASE TEAM: people search and 24-hour chat.
-- Nothing here has been run on the live database. Please review it, then run it once in the Supabase SQL editor.
-- Until it has run, the site says "People and chat aren't switched on yet" and everything else keeps working.
--
-- It adds: 1 table, 3 functions, 1 cleanup job. It does not change any existing table or privacy rule.

begin;

-- 1. Messages -------------------------------------------------------------------------------------
create table public.direct_messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (sender_id <> recipient_id)
);
create index direct_messages_sent_idx on public.direct_messages (sender_id, recipient_id, id);
create index direct_messages_received_idx on public.direct_messages (recipient_id, sender_id, id);
create index direct_messages_created_idx on public.direct_messages (created_at);

alter table public.direct_messages enable row level security;

-- Column permissions: nobody can choose the sender or the time, or edit a message after sending it.
revoke all on public.direct_messages from anon, authenticated;
grant select, insert (recipient_id, body), update (read_at) on public.direct_messages to authenticated;

-- Only the two people in a chat can read it, and only for 24 hours, even if the cleanup job is late.
create policy "read own recent messages" on public.direct_messages for select to authenticated
  using ((select auth.uid()) in (sender_id, recipient_id) and created_at > now() - interval '24 hours');
create policy "send as yourself" on public.direct_messages for insert to authenticated
  with check (sender_id = (select auth.uid()));
create policy "mark received as read" on public.direct_messages for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

-- 2. Finding people -------------------------------------------------------------------------------
-- These run with the owner's rights so that the privacy rules on `profiles` can stay as they are.
-- They return public fields only: never the email address, plan or settings.
create function public.search_profiles(q text)
returns table (user_id uuid, display_name text, handle text, city text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name, p.handle, p.city
  from public.profiles p
  where auth.uid() is not null
    and p.user_id <> auth.uid()
    and char_length(btrim(q)) between 2 and 40
    and (strpos(lower(p.display_name), lower(btrim(q))) > 0
      or strpos(lower(p.handle), lower(ltrim(btrim(q), '@'))) > 0)
  order by lower(p.handle) = lower(ltrim(btrim(q), '@')) desc nulls last, lower(p.display_name), p.user_id
  limit 20
$$;

create function public.public_profile(id uuid)
returns table (user_id uuid, display_name text, handle text, city text, bio text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.display_name, p.handle, p.city, p.bio
  from public.profiles p
  where auth.uid() is not null and p.user_id = public_profile.id
$$;

-- The signed-in person's chats, newest first: who it is with, the last message, how many are unread.
create function public.my_chats()
returns table (user_id uuid, display_name text, handle text, city text,
               last_body text, last_at timestamptz, last_mine boolean, unread bigint)
language sql stable security definer set search_path = '' as $$
  with m as (
    select d.*, case when d.sender_id = auth.uid() then d.recipient_id else d.sender_id end as other
    from public.direct_messages d
    where auth.uid() in (d.sender_id, d.recipient_id) and d.created_at > now() - interval '24 hours'
  ), latest as (
    select distinct on (m.other) m.* from m order by m.other, m.id desc
  )
  select l.other, p.display_name, p.handle, p.city, l.body, l.created_at, l.sender_id = auth.uid(),
         (select count(*) from m where m.other = l.other and m.recipient_id = auth.uid() and m.read_at is null)
  from latest l left join public.profiles p on p.user_id = l.other
  order by l.id desc
  limit 50
$$;

revoke execute on function public.search_profiles(text), public.public_profile(uuid), public.my_chats() from public, anon;
grant execute on function public.search_profiles(text), public.public_profile(uuid), public.my_chats() to authenticated;

commit;

-- 3. Really delete messages older than 24 hours, every 15 minutes ----------------------------------
create extension if not exists pg_cron;
select cron.schedule('delete-old-direct-messages', '*/15 * * * *',
  $$delete from public.direct_messages where created_at < now() - interval '24 hours'$$);

-- Make the new functions visible to the API straight away.
notify pgrst, 'reload schema';

-- To undo:
--   select cron.unschedule('delete-old-direct-messages');
--   drop function public.my_chats(), public.public_profile(uuid), public.search_profiles(text);
--   drop table public.direct_messages;
