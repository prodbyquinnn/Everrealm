# Everrealm: 15-Phase Fresh Build

## Goal
Build a new, original Everrealm: a browser-playable fantasy life-simulation RPG with a living world, meaningful life paths, connected systems, and persistent consequences. This is a fresh design, not a forced recreation of the old Base44 build. The Base44 project remains untouched.

## Creative direction
The primary experience is anime-inspired reincarnation fantasy with magic and swordsmanship at the center. Deep asset/business simulation, fictional bloodline inheritance, optional branching personal stories, and a dated world chronicle are core pillars. See `docs/creative-direction.md`.

## Phase gates
Every phase must deliver a tangible artifact, check/test, honest report, and update to feature status and known issues.

1. **Vision and repository foundation** — product blueprint, standards, React/Vite baseline, documentation, recoverable repo.
2. **Core game loop and application shell** — navigation, game state, action feedback, world clock foundation, responsive layout.
3. **Character creation and profile** — create/edit character, identity, attributes, traits, starter state.
4. **Calendar, aging, and simulation clock** — seasons/date, age changes, guarded time advance, ordered simulation updates, chronicle.
5. **Life activities, needs, and skills** — meaningful actions, time/energy costs, recovery, skill progression and feedback.
6. **Education and qualifications** — institutions, courses, performance, credentials, mentors, recovery paths.
7. **Career and employment** — job paths, applications, qualifications, experience, salary, promotions.
8. **Magic and swordsmanship mastery** — aptitude, disciplines, styles, techniques, instructors, training methods, equipment, progression gates, and practical uses. This is a primary gameplay pillar.
9. **Economy, assets, and personal finance** — auditable ledgers, liquidity, income/expenses, property, equipment, savings, debt, investments, and long-term net worth.
10. **NPC profiles, routines, and memory** — simulated identities, goals, schedules, careers, finances, and history.
11. **Relationships, reputation, and influence** — social graph, relationship changes, reputation networks, influence separate from wealth.
12. **World map, locations, and discovery** — locations, travel/exploration, regional identity and unlocks.
13. **Optional personal story, world events, and chronicle** — branching player-driven storylines, personal/local/world events, and a dated year/month/day timeline with meaningful consequences.
14. **Businesses, bloodlines, and generational legacy** — deep business operations and asset ownership, fictional inherited traits, family succession, inheritance, and optional reincarnation, delivered in tested vertical slices.
15. **Integration and release candidate** — persistence, save/load, connected systems, balancing, accessibility, mobile polish, test pass and release report.

## Technical baseline
- React + Vite.
- Keep the initial stable baseline in JavaScript; consider TypeScript after the foundation is steady.
- Supabase/PostgreSQL is the planned persistence layer for the now-approved guest-first account and cloud-save system. Provider/project setup and credentials remain pending; no secrets or remote writes until configured.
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
- Phase 15: local persistence, regression tests, and GitHub Actions validation are implemented. Guest-first account UI, passwordless email and optional OAuth client, separate cloud slots, stale-write protection, five-version backups, RLS schema, and authenticated account-deletion function are in the candidate. Live account activation still requires the owner to configure Supabase, apply the schema, enable providers/redirect URLs, deploy the Edge Function, add public build settings, and complete real-device tests. Release certification also requires final-head CI and browser playtests.
- Systems are functional pre-alpha prototypes, not fully balanced/deep simulation implementations. The ledger documents remaining limitations honestly.


## Confirmed account and guest-entry milestone

- Guest play is the default: no forced account creation and local-first saves.
- Approved account direction: passwordless email verification, optional Google/Apple OAuth, explicit guest-save copy into a separate account slot, and cloud save-slot list/load/update/delete.
- Cloud save rows use Supabase Auth identity and row-level security. Updates use optimistic concurrency to prevent stale overwrites.
- The client, schema, and account UI are implemented in the integration candidate. Actual activation requires Quinn's Supabase project, SQL schema application, provider/redirect configuration, and public URL/anon build variables.
- Do not represent browser localStorage as secure authentication, cloud sync, or anti-cheat.

## P1 completion checklist

- [x] Shift-based employment with attendance and wages only after completed shifts.
- [x] Productive business workers with measurable service capacity and payroll.
- [x] Practical mana-cost spellcasting and spell-specific effects.
- [x] Flexible 1–1,000 bronze business pricing UI.
- [x] Guest-first account and cloud-save client implementation, with provider activation pending external setup.
- [x] Small optional synthesized action SFX with mute preference.
- [ ] Manual mobile/desktop browser playtests and real-backend account verification.
- [ ] Independent DeepSeek review and valid bug-fix pass after all milestone playtests.
