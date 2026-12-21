# Everrealm API foundation

This is the first, deliberately small step in moving trusted game logic off the
player's browser.

## Local development

From this directory:

```bash
python -m venv .venv
# Activate the environment, then:
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload
pytest
```

The public health endpoint is `GET /health`. Authenticated identity is
available at `GET /v1/me`. Authenticated cloud-save proxy routes are available
under `/v1/saves` (list, create, read, update with optimistic concurrency, and delete).

## Configuration

Set `SUPABASE_URL` to the Supabase project URL and `SUPABASE_ANON_KEY` to the
Supabase public anon key as a private Render environment variable. Never use
or expose the Supabase service-role key. Configure
`EVERREALM_CORS_ORIGINS` as a comma-separated list of exact deployed frontend
origins before enabling browser requests. Do not use wildcard origins with
credentials.

The API verifies Supabase access tokens using the project's published JWKS,
checks issuer and audience, and accepts only asymmetric ES256/RS256 signatures.
Authorization must use trusted app metadata or server-side role records, never
user-editable profile metadata.

## Important current boundary

No game actions, currency changes, inventory changes, combat results, owner
operations, or save writes are accepted by this API yet. The existing browser
game remains the playable implementation. This scaffold is not a deployed
backend and does not yet make the current game server-authoritative.

Next migration steps:
1. Port pure game rules into tested Python domain modules.
2. Add authenticated, ownership-checked command handlers and server-side
   persistence with transaction/concurrency controls.
3. Move one system at a time behind API feature flags.
4. Compare Python results against the current JavaScript engine using shared
   fixtures before switching any live gameplay path.
5. Add rate limits, audit logs, backups, and operational monitoring before
   public rollout.
\n\n## Cloud save API\n\n- `GET /v1/saves`: list the signed-in player’s two slots.\n- `POST /v1/saves`: create a slot (slot number 1 or 2).\n- `GET /v1/saves/{slot_id}`: read one owned slot.\n- `PUT /v1/saves/{slot_id}`: update only if `expected_updated_at` still matches.\n- `DELETE /v1/saves/{slot_id}`: delete one owned slot.\n\nAll routes require a Supabase bearer token and use it with the anon key when\ncalling PostgREST, preserving the database RLS policies.\n