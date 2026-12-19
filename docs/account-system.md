# Guest-first accounts and cloud saves

## Player experience

- New players enter as guests. Registration is never required to play.
- Guest progress is stored locally in the browser and remains usable without a network connection.
- Players can request a passwordless email sign-in link or use Google/Apple OAuth after those providers are enabled in Supabase.
- Linking a guest world creates a **new cloud save slot**. It does not overwrite an existing account save.
- Players can list, load, update, refresh, and delete cloud slots from the Account screen.
- Cloud updates use the slot's last-seen `updated_at` value as an optimistic concurrency token. If another device updated the slot first, the stale update fails rather than silently overwriting the newer save.
- Local JSON export/import remains available independently of cloud accounts.

## Backend setup required before sign-in can work

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](../supabase/schema.sql).
3. In Authentication → URL Configuration, allow the deployed GitHub Pages origin and the local Vite development origin as redirect URLs.
4. Enable Email OTP/magic-link sign-in. Configure Google and/or Apple only if those providers are wanted.
5. Copy the project URL and public anon/publishable key into a local `.env.local` file using [`.env.example`](../.env.example) as the template.
6. Add the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as GitHub Actions/Pages build environment variables before publishing a configured build.
7. Run `npm run check`, then test guest play, email verification, guest linking, existing account saves, cross-device loading, stale-update conflict handling, sign-out, and deletion.

The anon key is intended for browser use only when Row Level Security is enabled. **Never expose a Supabase service-role key in a Vite `VITE_*` variable or client-side code.**

## Data and security boundaries

- Supabase Auth handles identity and email verification. Everrealm does not store player passwords.
- The `cloud_saves` table is protected by row-level security. A signed-in player can only read, insert, update, or delete rows whose `user_id` matches `auth.uid()`.
- Save payloads are versioned and pass through the same game save migration/validation code when loaded.
- Guest linking is an explicit copy into a new slot; the original local save is not deleted.
- Account saves are not server-authoritative gameplay. This is single-player cloud persistence, not anti-cheat. Public economies, redeem codes, multiplayer, or valuable competitive progression still require trusted server-side game rules.
- Account deletion and provider-side email recovery are managed through the configured Supabase Auth project. A full in-game account deletion request flow and retention policy are future work.

## Current implementation status

The client integration, guest-first UI, passwordless email link flow, optional Google/Apple OAuth hooks, save-slot operations, optimistic update conflict check, schema, and regression tests are implemented in the candidate branch.

**Activation is not yet complete:** this repository does not contain Quinn's Supabase project URL/anon key, and no provider configuration can be performed from GitHub code alone. Until those project settings and allowed redirect URLs are configured, the UI correctly stays in guest mode and does not pretend an account exists.
