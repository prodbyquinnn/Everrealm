# Everrealm account and guest-save setup

## What is implemented

- Guest-first character creation. No account is required to play; the browser stores the local save.
- Passwordless email sign-in / account creation through Supabase email OTP.
- Google and Apple OAuth entry points.
- Guest progress is copied to a new cloud slot after sign-in. Existing account saves are never overwritten by guest linking.
- Explicit cloud-slot load, update, delete, and restore-from-backup controls.
- Optimistic concurrency checks prevent an update from silently overwriting a cloud slot changed on another device.
- Row-level security policies restrict cloud saves and backups to their owning authenticated user.
- A server-side account deletion function deletes the authenticated account; foreign-key cascades remove its cloud saves and backups.
- The local guest save remains on the device when cloud slots are deleted or the account is deleted.

## Required one-time provider setup

The code is present, but live authentication cannot work until a Supabase project is configured. This is an external prerequisite, not something a client-only website can safely fake.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run supabase/migrations/202612190001_guest_first_cloud_saves.sql.
3. In Supabase Authentication, enable Email and configure the email OTP / magic-link template.
4. If you want Google or Apple login, configure each provider's OAuth credentials in Supabase and enable that provider. The buttons are intentionally not presented as ready until the project is configured.
5. Add the local project URL and public anon key to a local .env.local file using .env.example as the template. Never use a service-role key in the browser.
6. Deploy the account deletion Edge Function from supabase/functions/delete-account/index.ts. The function must have the server-side Supabase service-role secret available in its Edge Function environment. Never put that secret in .env.local, Vite variables, or GitHub client bundles.
7. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as GitHub Actions repository secrets for the production Pages build. The deploy workflow reads only these public client settings.
8. Add the local and production Everrealm URLs to Supabase Authentication's allowed redirect URLs.

## Save behavior and safety

- Guest play remains local-first and does not wait for authentication.
- Copying a guest save creates a new account slot; it does not merge or replace another save.
- Loading a cloud slot replaces the current local save on that device only after the player explicitly chooses Load.
- Updating a cloud slot requires an explicit click and the last-seen updated_at value. If another device changed it, the update fails instead of silently overwriting that newer version.
- Each successful cloud-slot update stores the previous version. The database trigger retains the five most recent backups. Restoring a backup creates a new slot, leaving the current slot untouched.
- Supabase Auth handles email verification and provider authentication. The app never stores account passwords.
- RLS is mandatory. Never disable it or expose a service-role key to the browser.
- Account deletion must run through the authenticated Edge Function. Deleting an auth user cascades its cloud saves and backups; the local browser save remains.

## Still pending external verification

- Supabase project creation, provider configuration, SQL migration execution, and Edge Function deployment.
- Live email OTP and Google/Apple OAuth testing.
- Two-device cloud-save and conflict testing.
- Account deletion test in the configured project.
- Production Pages environment secrets.

Until these are completed, the Account screen correctly reports that cloud setup is not connected, and guest mode remains playable. Do not mark the account milestone fully verified before the external setup and tests pass.