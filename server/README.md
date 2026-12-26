# DotBeat API (v0.2, auth on Supabase)

## Run
    npm install
    cp .env.example .env    # project URL and anon key; COOKIE_SECURE=false for local http only
    npm run dev
    npm test                # runs against a fake Supabase

## Routes (all under /api/v1/auth)
| Method and path | Body | Success |
|---|---|---|
| POST /register | email, password (8-72), displayName (1-50) | 201 `{ok}`, same for new and existing emails |
| POST /verify-email | token | 200 `{user}` + cookies |
| POST /resend-verification | email | 200 `{ok}` |
| POST /login | email, password, keepSignedIn | 200 `{user}` + cookies |
| POST /refresh | cookie | 200 `{ok}` + new cookies |
| POST /logout, /logout-all | cookie | 204 |
| POST /forgot-password | email | 200 `{ok}` |
| POST /reset-password | token, password | 200 `{ok}` |
| GET /me | cookie | 200 `{user}` |

`user` is `{id, email, displayName, emailVerified}`. Errors are `{error:{code,message}}`.

## Changes from v0.1
- User IDs are Supabase UUIDs (no `usr_` prefix).
- The 5-failure lockout (423) is replaced by a limit of 20 auth requests per 15 minutes per address (429).

## Supabase settings needed
- Turn email confirmation on.
- Email links must carry the token hash: `{{ .SiteURL }}/#/verify?token={{ .TokenHash }}` for sign-up and `{{ .SiteURL }}/#/reset?token={{ .TokenHash }}` for recovery.
- The frontend has those two routes. It must be served from the same origin as the API; `site.ts` does that at `/`.

## Before launch
- Supabase's own rate limits see this server's address for every user; check them under load.
- The rate limit here is in memory, so use a shared store if running more than one server.
- An access token stays valid for direct database calls until it expires, even after logout.

## Catalogue (no sign-in needed)

- `GET /api/v1/artists`, `GET /api/v1/artists/:id`
- `GET /api/v1/songs` (optional `artistId`), `GET /api/v1/songs/:id`

Lists take `limit` (default 20, max 50) and `cursor`, and return `{ items, nextCursor }`.
`duration` is in seconds; `durationText` is the readable form (`3:42`, `1:02:05`).

## Liked songs (sign-in required)

- `GET /api/v1/me/likes` (newest first, takes `limit` and `cursor`)
- `PUT` and `DELETE /api/v1/me/likes/:songId`

## Playlists (sign-in required, own playlists only)

- `GET` and `POST /api/v1/me/playlists`; `GET`, `PATCH`, `DELETE /api/v1/me/playlists/:id`
- `GET /api/v1/me/playlists/:id/songs`; `PUT` and `DELETE .../songs/:songId`

## Search (no sign-in needed)

- `GET /api/v1/search?q=ada&type=songs` (song titles, the default) or `type=artists` (artist names)

Takes `limit` and `cursor`, and returns `{ items, nextCursor }`.

## Listening history (sign-in required)

- `POST /api/v1/me/history` with `{ "songId": 1 }` when a song starts (nothing is saved in a private session)
- `GET /api/v1/me/history` (newest first)

## Profile and settings (sign-in required)

- `GET` and `PATCH /api/v1/me/profile`: displayName, handle, city, bio, avatarColor.
- `GET` and `PATCH /api/v1/me/settings`: send only the settings to change.

## People and chat (sign-in required)

Needs `database/requests/2026-12-people-and-chat.sql`, run by the database team. Until then these return 503 `NOT_READY`.

- `GET /api/v1/users?q=ada`: up to 20 people by name or handle (2 to 40 characters). Never returns emails.
- `GET /api/v1/users/:id`: public profile.
- `GET /api/v1/me/chats`: chats of the last 24 hours, with the last message and unread count.
- `GET /api/v1/me/chats/:userId`: the newest 100 messages, oldest first.
- `POST /api/v1/me/chats/:userId` with `{body}` (1 to 1000 characters).
- `PUT /api/v1/me/chats/:userId/read`: marks what they sent you as read.

The database hides messages after 24 hours and deletes them within 15 minutes after that.
