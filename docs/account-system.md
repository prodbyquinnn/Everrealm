# Guest-first accounts and cloud saves

## Player experience

- New players enter as guests. Registration is never required to play.
- Guest progress is stored locally in the browser and remains usable without a network connection.
- Players can request a passwordless email sign-in link or use Google/Apple OAuth after those providers are enabled in Supabase.
- Linking a guest world creates a new cloud save slot. It never overwrites an existing account save.
- Players can list, load, update, refresh, delete, and restore cloud slots from the Account screen.
- Cloud updates use the slot's last-seen updated_at value as an optimistic concurrency token. Stale clients cannot silently overwrite newer saves.
- Each cloud-slot update stores the previous version. The database trigger retains the five most recent backups; restoring one creates a separate new slot.
- Local JSON export/import remains available independently of cloud accounts.

## Backend setup required before sign-in can work

1. Create a Supabase project.
2. Run supabase/schema.sql in the Supabase SQL Editor. The timestamped migration in supabase/migrations is the versioned equivalent.
3. In Authentication URL Configuration, allow the deployed GitHub Pages URL and the local Vite development URL as redirect URLs.
4. Enable Email OTP/magic-link sign-in. Configure Google and/or Apple only if those providers are wanted.
5. Copy the project URL and public anon/publishable key into a local .env.local file using .env.example as the template.
6. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as GitHub Actions repository secrets. The Pages workflow injects only these public client values at build time.
7. Deploy supabase/functions/delete-account/index.ts as the delete-account Edge Function. Keep the Supabase service-role key only in the Edge Function's server-side environment, never in the browser or repository.
8. Run npm run check, then test guest play, email verification, guest linking, existing account saves, cross-device loading, stale-update conflict handling, backup restore, sign-out, and account deletion.

The anon key is intended for browser use only when Row Level Security is enabled. Never expose a Supabase service-role key in a Vite VITE_ variable or client-side code.

## Data and security boundaries

- Supabase Auth handles identity and email verification. Everrealm does not store player passwords.
- The cloud_saves table is protected by row-level security. A signed-in player can only read, insert, update, or delete rows whose user_id matches auth.uid().
- The cloud_save_backups table allows players to read and delete only their own backups. A server-side database trigger creates and retains the five newest backups for each slot.
- Save payloads are versioned and pass through the normal game save migration and validation code when loaded.
- Guest linking is an explicit copy into a new slot; the original local save is not deleted.
- Account deletion runs through the authenticated Edge Function. Deleting the auth user cascades its cloud saves and backups. The local browser guest save remains on that device.
- Cloud persistence is not server-authoritative gameplay. This is single-player cloud persistence, not anti-cheat. Public economies, redeem codes, multiplayer, or valuable competitive progression still require trusted server-side game rules.

## Current implementation status

The candidate contains the guest-first UI, passwordless email link flow, optional Google/Apple OAuth hooks, cloud slot operations, optimistic update conflict checks, five-version backup/restore, row-level security schema, and authenticated account-deletion function.

Activation is not complete until the owner configures the Supabase project, applies the schema, enables providers and redirect URLs, adds the public URL/anon key to the build environment, deploys the deletion function, and completes live email/OAuth and two-device tests. Until then the Account screen correctly stays in guest mode and does not pretend an account exists.