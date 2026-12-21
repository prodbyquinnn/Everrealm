# Everrealm Accounts, Cloud Saves, Owner Console & Feedback

## Provider
Supabase Auth + Postgres. The frontend uses only the project's publishable/anon key. Never put a service-role key or owner secret in Vite client variables.

## Setup required before live use
1. Create a Supabase project.
2. In its SQL Editor, run `supabase/schema.sql`.
3. Enable Email + Password authentication and set the desired email-confirmation policy.
4. Copy Project URL and publishable/anon key into local `.env` using `.env.example`. Configure the same variables in GitHub Pages build settings / repository Actions secrets or variables.
5. Build and deploy the development branch to a preview environment. GitHub Pages does not read local .env automatically.
6. Register your account in Everrealm.
7. In Supabase SQL Editor, run the one-time owner assignment from schema.sql, replacing `YOUR_SIGNUP_EMAIL` with the exact email you registered. This is intentionally manual and must never be exposed as a public client action.
8. Test account signup, email confirmation, sign-in, sign-out, save upload/download, cross-device save, and feedback submission/read with two accounts.

## Security model
- RLS limits cloud saves to the owning user.
- Feedback can be submitted by guests or signed-in players; reading is owner-only.
- Profiles are created as player by an auth trigger. Owner role is assigned only through private project SQL/admin control.
- Owner cheats run through a SECURITY DEFINER RPC that checks the authenticated profile role and updates the owner's cloud save. Never trust a role value from browser state.
- This initial implementation's owner RPC acts on the owner account's saved game only. For applying cheats to an active unsynced browser state, the client must upload first, invoke the cheat, then load the returned save; this workflow should be polished in the next integration pass.
- Email/password only for the first version. OAuth providers can be added after their provider credentials are configured.

## Owner powers in this prototype
+10,000 bronze, all listed test traits, max skill values, test inventory quantities, and SS magic test flag. The exact trait and inventory catalog must be reconciled with the full game content before release.

## Known limitation
The React account panel is added to the development UI, but Supabase services remain unavailable until project credentials, schema, auth settings, owner assignment, and a deployed build are configured. Never claim cloud accounts are live before that end-to-end test.
