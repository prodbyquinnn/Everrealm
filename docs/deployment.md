# Everrealm deployment

## GitHub Pages frontend

The deploy workflow is `.github/workflows/deploy-pages.yml`.

- Expected site: https://prodbyquinnn.github.io/Everrealm/
- Repository Pages source must be set to **GitHub Actions**.
- The workflow requires the public Supabase publishable/anon key in repository Actions Variables or Secrets as `VITE_SUPABASE_ANON_KEY`.
- The Supabase project URL is configured in the workflow. Never put a Supabase service-role key in frontend code or Actions build variables.

The main-branch Pages deployment workflow has succeeded on the current main commit. A successful workflow confirms the static build and deployment, not live account-provider, email, or database behavior.

## Python API deployment

A Render Blueprint is defined in `render.yaml`. To create the API:

1. Sign in to Render using the account that owns the Everrealm deployment.
2. Choose **New → Blueprint** and connect `prodbyquinnn/Everrealm`.
3. Select the `main` branch and review the `everrealm-api` web service.
4. Create the Blueprint. Render reads the service configuration from `render.yaml`.
5. Wait for deployment, then verify its `/health` endpoint returns `{"status":"ok","service":"everrealm-api"}`.

The Blueprint supplies the public Supabase project URL and restricts browser CORS to the GitHub Pages origin. It does not require a service-role key. Do not add one. The service currently verifies Supabase access tokens and exposes an authenticated identity endpoint; it does not yet own gameplay mutations or cloud-save persistence.

The free Render web-service plan may sleep when idle and is suitable for initial integration checks, not a production uptime promise. The frontend is not switched to use this API until authoritative gameplay endpoints and parity tests exist.

## Supabase configuration still requiring dashboard verification

- Confirm Email/Password sign-in is enabled.
- Confirm the deployed site URL and redirect URL `https://prodbyquinnn.github.io/Everrealm/` are in Auth URL Configuration.
- Confirm the schema in `supabase/schema.sql` and the permission migration in `supabase/migrations/` have been applied to the existing project.
- Confirm the designated Owner profile is correct. Never share or commit an account password.
- Test registration, sign-in, password reset, cloud slot isolation, and Owner-only feedback access with separate player and Owner accounts.

The GitHub integration can deploy source code, but it cannot inspect or change private Supabase dashboard settings or deploy a Render service without the project owner's authorization.

## Local development

Frontend: `npm install`, `npm run dev`, `npm test`, `npm run build`.

Backend: from `backend/`, install `python -m pip install -e ".[dev]"`, then run `uvicorn app.main:app --reload` and `pytest`.

## Release safety

A green CI build is not a browser playtest. Before public release, test mobile and desktop, install/offline behavior, save recovery/export/import, keyboard navigation, reduced motion, browser console errors, privacy disclosures, and real Supabase account flows.
