# DotBeat backend rules

- Stack: TypeScript, Express 5, Supabase (Auth and database). No other database, ORM or custom auth.
- The database belongs to the database team. Don't change the schema or privacy rules; write the request down.
- The live database is the reference. `database/schema.sql` is for context and is incomplete.
- Use the anon key only. Never the service role key. No secrets in the repo or in chats.
- Protected routes call `requireUser(req)` and query with the returned `db`.
- One router file per feature in `server/src/`, mounted in `app.ts`, under `/api/v1/`.
- Errors: `fail(status, CODE, message)`. JSON is camelCase; database columns are snake_case.
- Never accept `plan` or `user_id` from the request body.
- Every route has a test. Run `npm test` and show the output before saying it works.
- One task, one branch, one pull request, one reviewer. No direct pushes to `main`.
