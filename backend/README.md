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
available at `GET /v1/me`.

## Configuration

Set `SUPABASE_URL` to the Supabase project URL. Configure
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
