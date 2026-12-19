# Everrealm: 15-Phase Fresh Build

## Goal
Build a new, original Everrealm: a browser-playable fantasy life-simulation RPG with a living world, meaningful life paths, connected systems, and persistent consequences. This is a fresh design, not a forced recreation of the old Base44 build. The Base44 project remains untouched.

## Phase gates
Every phase must deliver a tangible artifact, check/test, honest report, and update to feature status and known issues.

1. **Vision and repository foundation** — product blueprint, standards, React/Vite baseline, documentation, recoverable repo.
2. **Core game loop and application shell** — navigation, game state, action feedback, world clock foundation, responsive layout.
3. **Character creation and profile** — create/edit character, identity, attributes, traits, starter state.
4. **Calendar, aging, and simulation clock** — seasons/date, age changes, guarded time advance, ordered simulation updates, chronicle.
5. **Life activities, needs, and skills** — meaningful actions, time/energy costs, recovery, skill progression and feedback.
6. **Education and qualifications** — institutions, courses, performance, credentials, mentors, recovery paths.
7. **Career and employment** — job paths, applications, qualifications, experience, salary, promotions.
8. **Magic disciplines and mastery** — aptitude, training, spell/discovery progression, practical non-combat uses.
9. **Economy and personal finance** — currency, transactions, income/expenses, savings, validation and balance.
10. **NPC profiles, routines, and memory** — simulated identities, goals, schedules, careers, finances, and history.
11. **Relationships, reputation, and influence** — social graph, relationship changes, reputation networks, influence separate from wealth.
12. **World map, locations, and discovery** — locations, travel/exploration, regional identity and unlocks.
13. **Events, consequences, and chronicle** — personal/local/world events, meaningful choices, persistent records.
14. **Organizations, businesses, property, and ownership** — guilds, societies, player/NPC businesses, property, leadership and expansion.
15. **Integration and release candidate** — persistence, save/load, connected systems, balancing, accessibility, mobile polish, test pass and release report.

## Technical baseline
- React + Vite.
- Keep the initial stable baseline in JavaScript; consider TypeScript after the foundation is steady.
- Supabase/PostgreSQL is a possible persistence layer pending setup and approval. No credentials or remote writes until configured.
- Local development should remain possible without paid services.
- Never commit secrets, API keys, service-role keys, or private player data.

## Integrity standards
- The old Base44 game remains untouched.
- Feature statuses: **New**, **Implemented**, **Tested**, **Incomplete**, **Later**.
- Don't claim parity with the old game or functionality that hasn't been verified.
- Prefer small, reviewable commits and recovery points.
- A UI without working behavior is not a finished feature.
- No phase is complete without a documented check/test result.

## Current status
- Phase 1–14: first connected prototype implementation is committed. See `docs/phase-implementation-ledger.md` for exact deliverables and boundaries.
- Phase 15: integration, local browser persistence, regression tests, and GitHub Actions validation are committed; release certification remains incomplete until CI and browser playtests pass.
- Systems are functional pre-alpha prototypes, not fully balanced/deep simulation implementations. The ledger documents remaining limitations honestly.
