# Guest-first accounts and cloud saves

The canonical implementation and activation guide is [Account system setup](account-system-setup.md).

The candidate includes guest-first local play, passwordless email sign-in, optional Google/Apple OAuth, separate cloud save slots, explicit load/update/delete/restore actions, optimistic conflict checks, Supabase row-level security, five-version remote backups, and an authenticated server-side account deletion function.

Live activation still requires a Supabase project, applying `supabase/migrations/202612190001_guest_first_cloud_saves.sql`, enabling the desired Auth providers, configuring redirect URLs, deploying the account deletion Edge Function, and setting only the public project URL/anon key in the production build environment.

Never expose the Supabase service-role key in browser code or any `VITE_*` variable. Cloud saves provide persistence, not server-authoritative anti-cheat.


Cloud-save concurrency timestamps are set by a database trigger on every update. This prevents a browser client from selecting its own `updated_at` value and makes the stale-write check rely on a server-owned timestamp.
