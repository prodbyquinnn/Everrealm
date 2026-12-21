# Everrealm multi-language architecture and migration plan

## Target responsibilities

- **React + JavaScript/TypeScript:** browser interface, rendering, accessibility,
  local presentation state, and user input.
- **Python + FastAPI:** trusted game rules, command validation, combat/economy
  calculations, progression, and server-side orchestration.
- **PostgreSQL (through Supabase initially):** accounts, role records, cloud
  saves, and eventually authoritative player/world state.
- **SQL:** constraints, indexes, row-level security, and transactional data rules.
- **HTML/CSS:** semantic structure and visual presentation.
- **Rust:** optional future tool for a measured performance bottleneck only.

## Security boundary

The browser is an untrusted client. It may request an action, but it must never
decide the authoritative result. The server must derive the player identity
from a verified access token, load current state from trusted storage, validate
the action, calculate the result, and commit it transactionally. Never accept a
client-provided balance, reward, damage result, owner role, or replacement
player state as authoritative.

Supabase row-level security remains important, but client-side checks alone
are not authorization. Owner permissions must be enforced by trusted
server-side role data or signed app metadata that ordinary users cannot edit.

## Incremental migration

1. **Foundation (this change):** add an isolated FastAPI service, strict
   Supabase JWT verification, health/identity endpoints, tests, and Python CI.
2. **Domain extraction:** port pure calculations from `src/game` to Python
   modules, preserving existing behavior and adding deterministic fixtures.
3. **Authoritative commands:** implement server-side commands for economy,
   inventory, combat, progression, events, and property. Each command loads
   trusted state and writes atomically.
4. **Persistence:** introduce versioned server state and migrations; retain
   export/import and a documented recovery path.
5. **Frontend adapter:** replace direct client-side state mutation system by
   system, with a temporary compatibility layer and feature flags.
6. **Hardening:** rate limits, idempotency keys, audit trails, abuse detection,
   backups, monitoring, and security review.
7. **Cutover:** only after parity tests and deployment checks pass, disable the
   corresponding client-authoritative path.

## Explicitly not done by the foundation

- The existing JavaScript engine has **not** been rewritten.
- GitHub Pages remains a static frontend host; it does not run FastAPI.
- No backend hosting, secrets, Supabase project settings, or database changes
  are assumed or modified.
- The current browser game is not yet protected against client-side save
  editing. Do not advertise it as cheat-proof or server-authoritative.
- The backend must be deployed separately and connected before it can protect
  real player sessions.

## Validation

- Python tests run independently from the existing Node/Vite checks.
- The production frontend and current game behavior remain untouched.
- Migration PRs should be reviewed and merged in small, reversible slices.
