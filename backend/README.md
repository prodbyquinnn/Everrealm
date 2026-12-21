# Everrealm API

The FastAPI service provides authenticated identity verification and cloud-save
persistence for the React/Vite game. Game rules are still being migrated
incrementally; the browser engine remains responsible for gameplay outcomes.

## Local development

From this directory:

```bash
python -m venv .venv
# Activate the environment, then:
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload
pytest
```

## Available routes

- `GET /health`: public process health check.
- `GET /v1/me`: return the identity proven by a Supabase access token.
- `GET /v1/saves`: list the signed-in player's two life slots.
- `POST /v1/saves`: create a slot (slot number 1 or 2).
- `GET /v1/saves/{slot_id}`: read one owned slot.
- `PUT /v1/saves/{slot_id}`: update only if `expected_updated_at` still matches.
- `DELETE /v1/saves/{slot_id}`: delete one owned slot.

All save routes require a Supabase bearer token. The API forwards that token
with the public anon key to Supabase PostgREST, preserving database RLS and
scoping every operation to the verified user. Updates use optimistic
concurrency so a stale device cannot silently overwrite a newer save.

## Configuration

Set `SUPABASE_URL` to the Supabase project URL and `SUPABASE_ANON_KEY` to the
Supabase public anon key as a private Render environment variable. Never use
or expose the Supabase service-role key. The anon key is public by design, but
it belongs in the Render environment for this API rather than being treated
as a privileged secret.

Configure `EVERREALM_CORS_ORIGINS` as a comma-separated list of exact deployed
frontend origins. Do not use wildcard origins with credentials.

The API verifies Supabase access tokens using the project's published JWKS,
checks issuer and audience, and accepts only asymmetric ES256/RS256 signatures.
Authorization must use trusted app metadata or server-side role records, never
user-editable profile metadata.

## Current authority boundary

Cloud-save CRUD and account identity are handled by the API. The API does not
yet decide combat outcomes, currency changes, inventory changes, progression,
business production, magic casting, or other gameplay actions. Those systems
remain in the JavaScript engine until their rules have been ported to tested
Python domain modules and compared against shared fixtures.

## Migration and release gates

1. Port pure game rules into tested Python domain modules.
2. Add authenticated, ownership-checked command handlers and server-side
   persistence with transaction/concurrency controls.
3. Move one system at a time behind API feature flags.
4. Compare Python results against the current JavaScript engine using shared
   fixtures before switching any live gameplay path.
5. Add rate limits, audit logs, backups, and operational monitoring before
   public rollout.
6. Complete live Render/Supabase create, load, update, delete, and cross-device
   conflict testing, plus mobile and desktop playtesting.
