# Everrealm deployment

## GitHub Pages frontend

The deploy workflow is `.github/workflows/deploy-pages.yml`.

- Expected site: https://prodbyquinnn.github.io/Everrealm/
- Repository Pages source must be set to **GitHub Actions**.
- The workflow requires the public Supabase publishable/anon key in repository Actions Variables or Secrets as `VITE_SUPABASE_ANON_KEY`.
- The Supabase project URL is configured in the workflow. Never put a Supabase service-role key in frontend code or Actions build variables.

A successful Pages workflow confirms static build and deployment, not live account-provider, email, or database behavior.

## Render API and cloud saves

The Render Blueprint is `render.yaml`. It defines `SUPABASE_ANON_KEY` as a Render environment variable with `sync: false`, so the public anon/publishable key must be supplied in Render's environment settings. The API uses this key together with the signed-in player's access token for Supabase PostgREST calls. **Without this Render variable, cloud save requests fail with `Cloud save storage is not configured` (HTTP 503), even if account sign-in works.**

- API health: `https://everrealm-api.onrender.com/health`
- API account verification: authenticated `GET /v1/me`
- Cloud save routes: authenticated `GET/POST /v1/saves`, `GET/PUT/DELETE /v1/saves/{slot_id}`

Do not use a Supabase service-role key. The public anon/publishable key is intended for this client-authenticated setup; row access is constrained by Supabase RLS and the player's token.

Render's free web service may sleep when idle, so the first save request can take a little longer while it wakes.

## Supabase configuration

The existing Supabase project must have the SQL in `supabase/schema.sql` applied. This creates `profiles`, `cloud_saves`, `feedback`, ownership policies, and the Owner-only function. Also verify:

- Email/Password sign-in is enabled.
- Site URL and redirect URL `https://prodbyquinnn.github.io/Everrealm/` are in Auth URL Configuration.
- The public anon/publishable key is configured as GitHub Actions variable/secret `VITE_SUPABASE_ANON_KEY` **and** Render environment variable `SUPABASE_ANON_KEY`.
- The designated Owner profile is correct. Never share or commit an account password.
- Registration, sign-in, password reset, cloud slot isolation, and Owner-only feedback access are tested with separate player and Owner accounts.

The GitHub integration can deploy source code, but it cannot inspect or change private Supabase/Render dashboard settings or apply SQL there without the project owner's authorization.

## Local development

Frontend: `npm install`, `npm run dev`, `npm test`, `npm run build`.

Backend: from `backend/`, install `python -m pip install -e ".[dev]"`, then run `uvicorn app.main:app --reload` and `pytest`.

## Release safety

A green CI build is not a browser playtest. Before public release, test mobile and desktop, install/offline behavior, save recovery/export/import, keyboard navigation, reduced motion, browser console errors, privacy disclosures, and real Supabase account flows.
