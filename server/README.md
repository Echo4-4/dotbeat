# DotBeat auth service (v0.1)

Auth endpoints from the team spec, using an in-memory store so you can run and test
the flows before the database is ready.

## Run
    npm install
    npm run dev                       # builds and starts on :4000
    COOKIE_SECURE=false npm run dev   # only for plain http local testing

Verification emails are printed to the console as `[dev] verification token ...`.
Replace that log line with an email send before launch.

## Implemented
register, verify-email, login (lockout after 5 failures for 15 min), refresh (rotation,
reuse detection revokes the whole session family), logout, logout-all, me.

## Not yet implemented (next)
- PostgreSQL store (replace the MemoryStore methods in src/store.ts)
- forgot-password / reset-password
- Google and Apple OAuth routes
- Redis rate limits (spec table in the auth spec)
- Argon2id (swap the two functions in src/password.ts)
- CORS configuration for the front-end origin
