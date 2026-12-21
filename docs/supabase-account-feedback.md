# Everrealm Accounts, Two Life Slots, Owner Console & Feedback

## What this system is designed to provide
- Email/password registration and sign-in.
- Password reset by email and signed-in password changes.
- Two separate cloud life slots per account. Players can save, load/switch, update, and delete either slot without overwriting the other.
- A third or later slot is intentionally not enabled. Extra slots are reserved as a possible optional paid upgrade in a later phase.
- Guest feedback submission and a private Owner-only feedback inbox.
- Server-authorized Owner tools that act only on the Owner's selected life slot.

## Provider
Supabase Auth + Postgres. The frontend uses only the project's public anon/publishable key. Never put a service-role key or Owner password in Vite client variables.

## External setup required before accounts can actually work
1. Create a Supabase project.
2. In Supabase SQL Editor, run the complete `supabase/schema.sql` file.
3. In Authentication -> Providers, enable Email. Set the confirmation behavior you want. Email/password is the current implemented provider.
4. In Authentication -> URL Configuration, add the exact preview/deployed game URL to the allowed redirect URLs.
5. Copy the Supabase Project URL and public anon/publishable key into a local `.env` based on `.env.example`.
6. Add those same two values to the development deployment's build environment. A local `.env` file is not automatically available to GitHub Pages.
7. Build and deploy a development preview with those variables. Do not deploy to production until the Creative Director approves it.
8. Open the preview on desktop, create an account using an email you control, and confirm it if email confirmation is enabled.
9. In Supabase SQL Editor, run the one-time Owner promotion statement at the bottom of `supabase/schema.sql`, replacing the placeholder with the exact email used for registration.
10. Sign out and sign back in. The Owner console should then appear after the app reads the server-stored role.

## Player use
- Sign up or sign in from Account & Feedback.
- Save the current guest character into an empty life slot.
- To create a second independent life, select your existing slot and use the empty-slot new-life action. The game first saves your current progress into the selected slot, then creates the new character in the empty slot.
- Select a slot and choose Switch to load that character. Save current life updates only the selected slot.
- The database enforces a maximum of two starting slots per account using a unique (user_id, slot_number) constraint and a slot number check.
- Extra paid slots are not active and no payment provider is configured.

## Owner powers
- Grant 10,000 gold. The current game currency conversion is 500 bronze per gold, so the server adds 5,000,000 bronze.
- Unlock the Owner trait set.
- Set all current skill values to 100.
- Restore health, energy, mood, focus, and mana.
- Set magic progression to the current prototype's SS marker.
- Review player feedback from the private Owner inbox.

Owner actions are database RPC calls. The database checks the authenticated profile role and the selected slot owner. The client cannot grant itself Owner status. Owner assignment is a one-time private SQL action after account creation.

## Feedback visibility
Players can submit feedback with or without signing in. Only a profile whose database role is `owner` can read or update the feedback inbox. ChatGPT cannot automatically see the Supabase inbox unless a supported connection or explicit export is provided; the Owner console is the direct review location.

## Security and data notes
- Row-level security restricts cloud saves to their owning account.
- Feedback insertion is public, but reading is Owner-only.
- New profiles are always created with role `player`.
- A database-level unique constraint permits only one `owner` profile for the entire game.
- The Owner panel remains hidden until the signed-in account's role has been fetched and verified.
- Owner cheats can only change a life slot owned by the authenticated Owner account.
- The browser only receives the public anon key. Never expose the service-role key.
- Save updates use the slot's `updated_at` value as a conflict token. If another device changed the slot, refresh it before saving again.
- Deleting a cloud slot is permanent. Local guest saves are not automatically deleted.

## Honest current status
The development branch now contains the account UI, Supabase client/service, two-slot cloud-save contract, Owner-only feedback/cheat SQL, and setup instructions. **This is not live or end-to-end verified yet.** A Supabase project, redirect configuration, environment values, account registration, and private Owner promotion are external setup steps that cannot be completed from the repository alone. Exact-head CI and a real desktop signup/two-slot/Owner/feedback test are still required before calling the feature complete.


## Connected project configuration

The project URL is configured in the GitHub Actions validation and Pages build workflows. Add the Supabase publishable key as a GitHub Actions repository variable named `VITE_SUPABASE_ANON_KEY` (Settings → Secrets and variables → Actions → Variables). This is a public browser key, not a service-role secret. Never add a service-role key to Vite or browser code.

The signup trigger assigns the Owner role only to `prodbyquinnn@gmail.com`; every other new account receives the player role. The database's unique partial index prevents a second Owner. If that email already registered before the updated trigger was installed, run the one-time promotion SQL at the bottom of `supabase/schema.sql`.
