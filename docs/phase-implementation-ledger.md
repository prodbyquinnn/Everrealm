# Everrealm — Phase 1–15 Implementation Ledger

**Build target:** browser-playable fantasy life-simulation RPG  
**Source of truth:** this repository  
**Current branch:** default branch  
**Release state:** connected pre-alpha vertical slice; not yet release-certified  
**Test integrity:** automated test suite and GitHub Actions workflow added. No local npm install/build has been run from this chat. CI outcome must be checked before calling the build verified.

## Phase ledger

| Phase | System | Status | Current deliverable |
|---|---|---|---|
| 1 | Vision & repository foundation | Implemented | Master blueprint, standards, React/Vite base, 15-phase plan |
| 2 | Core loop & application shell | Implemented | Responsive navigation, state-driven pages, action feedback, daily/monthly advance |
| 3 | Character creation & profile | Implemented | First-run name/pronouns flow, character attributes, traits, profile |
| 4 | Calendar, aging & clock | Implemented prototype | Days/months/seasons/years, age-up, ordered daily income/needs/NPC updates |
| 5 | Activities, needs & skills | Implemented prototype | Study, fitness, crafting, social, exploration, magic, rest; energy/needs/skill feedback |
| 6 | Education & qualifications | Implemented prototype | Course catalog, tuition, skill boosts, credentials |
| 7 | Career & employment | Implemented prototype | Job board, skill requirements, employment, wages, experience, reviews |
| 8 | Magic & mastery | Implemented prototype | Magic training, discipline gates, spellbook, utility spell descriptions |
| 9 | Economy & personal finance | Implemented prototype | Wallet, purchases, tuition, travel costs, daily wage, validation |
| 10 | NPC profiles, routines & memory | Implemented prototype | Seeded named NPCs with goals, traits, jobs, wealth, skills; simulation updates |
| 11 | Relationships, reputation & influence | Implemented prototype | Social actions, bond values, reputation, organization membership/influence |
| 12 | World map & discovery | Implemented prototype | Location catalog, unlock/travel costs, regional descriptions |
| 13 | Events, consequences & chronicle | Implemented prototype | Random world events, choices/effects, action history |
| 14 | Organizations, businesses & property | Implemented prototype | Joinable organizations, starter business ownership, property purchases |
| 15 | Integration, persistence & release candidate | Incomplete | All prototype systems wired into UI; local browser save/load, regression tests, CI added; balance, deeper simulation, cloud sync, accessibility audit, and successful CI still pending |

## How to play locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev` and open the Vite URL.
4. Run `npm test` for engine regression tests.
5. Run `npm run build` or `npm run check` to validate.
6. Player saves are stored in the browser's localStorage. They are device/browser-local, not cloud account sync.

## Prototype boundaries / known limitations
- Single player; no multiplayer or server-authoritative account system.
- LocalStorage save only; no cloud backup or cross-device sync.
- Time and NPC simulation are simplified discrete ticks, not a full persistent world server.
- NPC schedules, memory, business operations, organization governance, school terms, and job promotions are starter simulations.
- Business currently creates an ownership record; detailed staff/customer/operating loops are not complete.
- Property is a purchase record; housing needs, rent, maintenance, and construction are not yet simulated.
- Economy uses one coin denomination and initial fixed prices.
- Event catalog and choices are hand-authored; world-event variety and event pacing need balancing.
- Character attributes and actions need tuning, accessibility review, mobile browser playtest, and a full release pass.
- No cloud service credentials are included or required for local play.

## Acceptance / verification
- [x] Repository and product blueprint exist.
- [x] All main gameplay screens are connected to a shared state model.
- [x] Core action transitions validate health, energy, mood, focus, reputation, age, and wallet.
- [x] Time advance is blocked while a choice event is unresolved.
- [x] Local save/load is wired to state changes.
- [x] Node test cases added for fresh state, study, energy guard, tuition, wage, event lock, and wallet validation.
- [x] GitHub Actions workflow added to run tests and production build.
- [ ] Successful GitHub Actions result confirmed. First run failed before install/test/build because setup-node npm caching requires a lockfile; workflow cache setting was removed in a follow-up commit. Rerun result is not yet visible.
- [ ] Browser playtest completed on mobile and desktop.
- [ ] Release-candidate balancing, accessibility, persistence recovery, and full integration review completed.

## Next development pass
Use CI results and playtest feedback to fix defects first, then deepen simulation systems: NPC routines and social memories, career progression, course calendars, business operations, property upkeep, economy balance, richer event chains, and optional cloud persistence.
