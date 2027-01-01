## Phase 49 — Guilds, noble houses and social standing expansion (2026-12-29)
- Branch: development/phase-49-social-standing
- Added src/game/social-standing.js: bounded guild dues obligations (paid from existing money only), favor records, call-favor for temporary non-monetary privileges, and monthly overdue/expiry processing.
- Integrated into engine monthly tick after reputation decay. Fresh player state includes socialStanding.
- Tests: social-standing.test.js covers conservation, membership requirement, standing gate, deterministic overdue, and no money creation.
- Full regression: 276/276 tests passed. Production build succeeded.
- Preserved: age-zero reincarnation, monthly progression, 12 kingdoms / 46 cities, no rank promotion, no achievements, no unapproved noble titles or canon conflicts, no AI rewards or money mint.
- Merged to main through PR #57 on 2026-12-29. Phase 50 was subsequently implemented on PR #59; see the Phase 50 verification entry below.

## Phase 47 — Taxes, public spending and treasury services (2026-12-25)
- Branch: development/phase-47-treasury-services
- Added src/game/treasury-services.js: bounded tax collection from existing NPC actor cash and business market operating receipts transferred into kingdom treasuries; public service spending that reduces treasury stress and route risk using existing funds only.
- Engine monthly tick calls applyMonthlyTreasuryServices after governance so tax and service outcomes persist.
- Tests: treasury-services.test.js covers conservation, transfer integrity, stress relief bounds, and low-balance refusal. Full regression and production build to be verified.
- Preserved: age-zero reincarnation, monthly progression, 12 kingdoms / 46 cities, no unapproved political canon, no AI rewards or money mint.
- Not merged. Not deployed. Phase 48 (reputation by audience) not started.


## Phase 46 — Regional trade routes and logistics (2026-12-24)
- Branch: development/phase-46-logistics
- Added src/game/trade-routes.js: canonical corridors for 12 ledger kingdom ids, capacity/risk/disruption, shipGoods with conservation and bounded risk loss, simulateTradeLogistics monthly pass.
- Expanded market routes state from {risk, active} to include corridors and logistics history via ensureRoutesState (backward compatible).
- Engine monthly tick calls simulateTradeLogistics after market months so goods movement persists.
- Tests: 256/256 full regression. Production build succeeded.
- Preserved: age-zero reincarnation, monthly progression, 12 kingdoms / 46 cities, no unapproved names on pending kingdoms, no AI rewards/money mint.
- Not merged. Not deployed. Phase 47 (taxes/treasury services) not started.


## Family completion (2026-12-23)
Children now have personality, ambition, skills, sibling bonds, and yearly events. Capacity follows housing up to 6. Minors cannot inherit. Player is not switched into an heir. Phase 46 not started.

## Family core (2026-12-23)
Marriage, children, wills, and one-time estate transfer on existing assets. Age-zero reincarnation preserved. Monthly loop unchanged. Diplomacy deferred. Phase 46 not started.

## Production readiness (2026-12-23)
Connected existing guild contract and expedition actions to the dungeon screen. Hardened public asset paths. Diplomacy gameplay remains deferred. Phase 46 not started. Achievements and guild rank promotion not invented.

## Audit repair (2026-12-23)
Fixed GitHub Pages art base paths and current-version save hydration for magic, guilds, livelihood, dungeons, governance, and currency. Phase 46 not started.

## UI overhaul third pass (2026-12-23)
Birth preview, education, career, and event presentation. Not merged.

## UI overhaul second pass (2026-12-23)
Dedicated monthly, magic, combat, social, economy, business, and account screens. Not merged.

## Phase 45 — Currency confidence, exchange, credit (2026-12-23)
Implemented locally on development/phase-45 from Phase 44. Not merged.

## Phase 44 — Kingdom governance (2026-12-23)
Implemented locally on development/phase-44 from Phase 43. Not merged.

## Phase 43 — Guilds, contracts, expeditions (2026-12-23)
Implemented on development/phase-43 from Phase 42. Not merged.

## 2026-12-23 — Foundation correction II
Fixed void double self-damage and unknown NPC teleport. Added childhood UI, magic casting UI, functional conditions, livelihood branches, NPC graph steps, and river groundwork.
# Everrealm — Phase 1–15 Implementation Ledger

## Foundation correction (2026-12-23)
- Branch: development/foundation-rebuild
- Corrected mana regeneration, efficiency, distinct school effects, childhood decisions, combat consequences, Vael River course, NPC unknown-location handling, and livelihood monthly outcomes.
- Tests: 208/208. Build: succeeded.
- Not merged. Not deployed.

**Build target:** browser-playable fantasy life-simulation RPG  
**Source of truth:** this repository  
**Current branch:** default branch  
**Release state:** connected pre-alpha vertical slice; not yet release-certified  
**Test integrity:** GitHub Actions run #16 on Node 22 completed successfully: npm install, all 13 engine regression tests, and Vite production build passed. Offline/installable web app support was added in later commits and awaits the next CI run.

## Canon integration checkpoint
- [x] Added structured source-of-truth anchors for The Sovereign of Shadows.
- [x] Recorded confirmed world rules, named kingdoms, Shadow Dominion, and known character facts.
- [x] Added automated tests that guard the canon anchors and approval queue.
- [ ] Replace legacy Asterfall placeholder content with approved manhwa locations, institutions, NPCs, and events.
- [ ] Add timeline-aware canon events and explicit alternate-history branching.

## Phase ledger

| Phase | System | Status | Current deliverable |
|---|---|---|---|
| 1 | Vision & repository foundation | Implemented | Master blueprint, standards, React/Vite base, 15-phase plan |
| 2 | Core loop & application shell | Implemented | Responsive navigation, state-driven pages, action feedback, daily/monthly advance |
| 3 | Character creation & profile | Implemented prototype | First-run identity, attributes, traits, profile; random race and rare birth-status generation remain to implement |
| 4 | Calendar, aging & clock | Implemented prototype | 30-day months, 3-month seasons, yearly player/NPC age-up, daily ordered updates, capped batch advance |
| 5 | Activities, needs & skills | Implemented prototype | Study, fitness, crafting, social, exploration, magic, rest; energy/needs/skill feedback |
| 6 | Education & qualifications | Implemented prototype | Eight course tracks, enrollment/tuition, three-session study progress, credential and skill awards |
| 7 | Career & employment | Implemented prototype | Eight job paths, skill requirements, employment, wages, experience, reviews |
| 8 | Magic & mastery | In progress | Structured magic control/theory training and swordsmanship technique/footwork tracks; spellbook retained; instructor, styles, equipment, assessments, and advanced mastery gates remain to build |
| 9 | Economy & personal finance | Implemented prototype | Wallet, purchases, tuition, travel costs, daily wage, validation |
| 10 | NPC profiles, routines & memory | Implemented prototype | Eight named NPCs, goals, traits, jobs, wealth, skills, day counters, basic periodic location/wealth progression, limited social memory |
| 11 | Relationships, reputation & influence | Implemented prototype | Social actions, bond values, reputation, organization membership/influence |
| 12 | World map & discovery | Implemented prototype | Eight locations, unlock/travel costs, regional descriptions |
| 13 | Events, consequences & chronicle | Implemented prototype | Eight authored world events with data-driven choices/effects and action history |
| 14 | Organizations, businesses, property & social institutions | Implemented prototype | Joinable organizations, starter business, property purchase; deep operations, playable peoples, lineage, noble houses, titles, and social mobility remain to implement |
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
- Browser localStorage save with a last-known-good JSON backup, schema v1→v5 migration, and manual JSON export/import; PWA manifest and lightweight offline shell/asset cache; no cloud backup or cross-device sync.
- Time and NPC simulation are simplified discrete ticks, not a full persistent world server.
- NPC schedules, memory, business operations, organization governance, school terms, and job promotions are starter simulations.
- Business currently has a basic daily income and monthly bookkeeping loop; staff/customer/competition/costs and business risk are not complete.
- Property is a purchase record; housing needs, rent, maintenance, and construction are not yet simulated.
- Economy uses one coin denomination and initial fixed prices.
- Event catalog and choices are hand-authored; world-event variety and event pacing need balancing.
- Character attributes and actions need tuning, accessibility review, mobile browser playtest, and a full release pass. NPC routines and memories are lightweight prototypes, not autonomous agents.
- No cloud service credentials are included or required for local play.

## Acceptance / verification
- [x] Repository and product blueprint exist.
- [x] All main gameplay screens are connected to a shared state model.
- [x] Core action transitions validate health, energy, mood, focus, reputation, age, and wallet.
- [x] Time advance is blocked while a choice event is unresolved.
- [x] Local save/load is wired to state changes.
- [x] 32 Node test cases cover fresh state, actions, energy guard, staged courses, wage, event lock/choice, state validation, time cap/year, save export/import/migration, and starter business.
- [x] GitHub Actions workflow added to run tests and production build.
- [x] GitHub Actions run #28 passed npm install, all 18 regression tests, and Vite production build on Node 22, including PWA, expanded catalogs, and stricter state validation.
- [x] CI run #32 passed final accessibility/readability CSS changes.
- [x] CI run #38 passed after final vector PWA icon and manifest updates.
- [ ] Browser playtest completed on mobile and desktop.
- [ ] Release-candidate balancing, accessibility, persistence recovery, and full integration review completed.

## Next development pass
1. Migrate the legacy placeholder catalog to the approved manhwa world, starting with Vaeldorn and its known institutions.
2. Add timeline-aware canon event records and canon-safe NPC simulation.
3. Deepen simulation systems: NPC routines and social memories, career progression, course calendars, business operations, property upkeep, economy balance, and optional cloud persistence.
Use CI results and playtest feedback to fix defects first, then deepen simulation systems: NPC routines and social memories, career progression, course calendars, business operations, property upkeep, economy balance, richer event chains, and optional cloud persistence.

## Regional simulation correction and event pools
- [x] Replace legacy NPC monthly destinations with the Vaeldorn regional location catalog.
- [x] Scope random and scheduled events to the player's current location.
- [x] Add an original Vaeldorn courtyard event as a local starter event.
- [x] Add regression tests for event eligibility, NPC movement boundaries, and event-roll selection.
- [ ] Expand each district with multiple event chains and location-specific activity modifiers.

## Vaeldorn playable region implementation
- [x] Replace generic Asterfall map and starter content with a Vaeldorn regional setting.
- [x] Add seven original local districts/settlements, each labeled as compatible expansion.
- [x] Add supporting NPCs, study institutions, organizations, employers, courses, and local events.
- [x] Start new characters in Vaeldorn and update all major UI labels.
- [x] Upgrade saves to schema v4, preserving player progression and chronicle while migrating legacy placeholder worlds and adding combat-training records.
- [x] Add regression tests for new-world setup, travel, lore labels, and v2 migration.
- [ ] Add location-specific activity effects, schedules, and regional event pools.


## Creative Director direction checkpoint
- [x] Record anime-inspired reincarnation fantasy as the primary product identity.
- [x] Set magic and swordsmanship as primary gameplay pillars.
- [x] Specify deep, consequence-driven business, asset, investment, and wealth simulation.
- [x] Specify fictional bloodline traits, inheritance, variation, and generational legacy.
- [x] Specify optional branching personal storylines.
- [x] Specify a dated world timeline and chronicle across personal and world events.
- [ ] Implement the redesigned core loop and magic/swordsmanship training vertical slice.
- [ ] Replace the starter passive business prototype with an auditable operating business model.
- [ ] Design and test the lineage/inheritance state model before exposing it in player UI.
- [ ] Integrate optional story flags and timeline event scopes into the chronicle.

**Important:** This checkpoint records approved direction, not completed gameplay. Existing magic, business, NPC, and chronicle features remain starter prototypes until redesigned and tested against the new specification.


## Phase 8 vertical slice — combat foundations
- [x] Add separate player progression tracks for magic and swordsmanship.
- [x] Split magic training into mana control and mana theory.
- [x] Split sword training into technique and footwork.
- [x] Charge meaningful energy for focused training sessions and block training when fatigued.
- [x] Preserve existing saves through schema v4→v5 migration, adding new training fields without erasing prior progress.
- [x] Add dedicated Combat & Magic UI with separate training panels and spellbook.
- [ ] Verify new progression and migration tests in GitHub Actions (latest run queued).
- [ ] Add instructor quality, training locations, styles, equipment condition, sparring, and mastery assessments in later slices.

**Scope note:** The current slice is a foundation, not a complete combat system. It does not yet simulate live battles, assign F–SS ranks, or imply that training alone guarantees combat superiority.


## New approved direction — playable races and nobility
- [x] Approve random race identity for the initial playable birth.
- [x] Approve regional discovery and relationships as ways to encounter other peoples and form mixed-ancestry families.
- [x] Approve generational continuation as a child, with prior-character legacy preserved.
- [x] Approve distinct, balanced race qualities and trade-offs, separate from culture and individual traits.
- [x] Approve rare/random noble birth as one possible starting circumstance.
- [x] Approve exceptional merit as a path to a bestowed title.
- [x] Approve rare, voluntary royal/noble marriage offers after major accomplishments.
- [ ] Confirm the canon race/people list and any existing inheritance rules before populating the race catalog.
- [ ] Design and test race inheritance, generation transitions, and noble-status state models.
- [ ] Implement merit recognition, title grants, royal relationship thresholds, offers, and political consequences.
- [ ] Integrate births, race/heritage, titles, marriage choices, and succession into the dated chronicle.

**Scope note:** This records approved design direction, not implemented gameplay. Do not invent canon races, royal houses, title laws, or inheritance rules. Distinguish confirmed canon from compatible game expansions and pending approvals.


## Phase 8 slice — local instructors and training quality
- [x] Add location-specific magic and swordsmanship instructors as compatible Vaeldorn/Highward expansions.
- [x] Charge a transparent per-lesson fee and reject unavailable, mismatched, or unaffordable instruction.
- [x] Make instructor quality improve only the relevant training focus; core skill progression remains gradual.
- [x] Add local instructor UI and show where advanced instruction can be found.
- [x] Add regression tests for fees, location restrictions, focus restrictions, and failed lesson state preservation.
- [ ] Add named sword styles, weapon proficiency, equipment condition, and sparring resolution.
- [ ] Run browser playtests on mobile and desktop after the next combat slice.

**Scope note:** Instructor names and venues are compatible original game expansions, not manhwa canon characters or institutions. Instruction improves training records only; no F–SS rank is assigned.

 
## Phase 8 slice — sword styles, equipment, and sparring
- [x] Add three named compatible-expansion sword styles with distinct practice bonuses.
- [x] Track practice-sword condition and proficiency independently from swordsmanship skill.
- [x] Add condition-based repair costs so equipment wear has a recovery path.
- [x] Add controlled sparring opponents with transparent difficulty, skill-based outcomes, equipment wear, and non-graphic consequences.
- [x] Add Combat & Magic UI for style practice, equipment condition, proficiency, and sparring.
- [x] Upgrade save schema to v5 and migrate v1–v4 saves without losing existing progress.
- [x] Add regression tests for style selection, sparring outcomes, broken equipment, and v4 migration.
- [ ] Expand weapon inventory, repairs, diverse weapon classes, real encounters, and mastery assessments.

**Scope note:** Sword styles and sparring partners are compatible original game expansions, not manhwa canon institutions or named characters. This slice is a controlled training-yard prototype, not a complete combat system.

## Cross-cutting security and redeem-code direction
- [x] Record anti-cheat as a Phase 15 release gate and an early architecture requirement.
- [x] Specify server-authoritative progression, balances, age, equipment, timed boosts, and code redemption before public multiplayer/economy features.
- [x] Specify ordinary 2x mastery boosts for 10 real-time minutes and privileged creator/admin rewards such as +2 character years or +10,000,000 in-world gold, with expiry, redemption caps, idempotency, auditability, and rate limits.
- [ ] Add trusted backend/account persistence before any public redeem-code issuance.
- [ ] Implement secure server-side code validation and reward transactions; no live codes are created in this slice.
- [ ] Add security tests for replay, duplicate redemption, expired codes, cap exhaustion, privilege escalation, clock manipulation, and invalid reward payloads.

**Scope note:** The current static GitHub Pages/localStorage build is not anti-cheat secure. Client-side validation is a correctness check only. Never expose real code rewards or claim tamper resistance until authoritative backend services exist.


## Latest Phase 8 verification — 2026-12-19
- [x] GitHub Actions validation passed on commit `1d1b52b45a258c5f8d9fb01ba2f8a4121dfa9e62`.
- [x] All 39 Node regression tests passed, including sword-style selection, controlled sparring outcomes, broken-equipment rejection, and v4-to-v5 save migration.
- [x] Vite production build passed (1.33 seconds in the workflow log).
- [x] GitHub Pages build and deployment workflow completed successfully for the same commit.
- [ ] Mobile and desktop browser playtests remain outstanding.


## Latest verification — 2026-12-19, equipment repair included
- [x] Latest main commit `ca2c05383a48770eb74c2e55b08a91f64bd5b05a` passed GitHub Actions validation.
- [x] All 41 Node regression tests passed, including repair pricing, full-condition rejection, and insufficient-funds protection.
- [x] Vite production build passed.
- [x] GitHub Pages deployment completed successfully for the same commit.
- [ ] Manual mobile and desktop browser playtests remain outstanding.

## Phase 9 implementation slice — business operations and personal finance (2026-12-19)
- [x] Add a dedicated business ledger with separate business cash, stock, unit cost, selling price, demand, operating costs, payroll, debt, cumulative revenue/cost/profit, and daily P&L.
- [x] Add owner investment, stock replenishment, price changes, worker hiring/dismissal, and business cash affordability checks.
- [x] Add separate personal savings with wallet-to-savings deposits and withdrawals.
- [x] Add save schema v6 and migrate v1-v5 saves, including conversion of the old simple business record.
- [x] Surface business operations and personal savings in the Economy and Business screens.
- [x] Add regression coverage for ledger calculations, inventory, investment, payroll, pricing, savings, and v5 migration.
- [ ] Expand into suppliers, contracts, property operating expenses, loans/repayment, market cycles, valuation, taxes, and diversified ownership.
- [ ] Manual mobile and desktop playtests remain outstanding.

**Scope note:** This is a deeper single-venture prototype, not yet the full multi-company economic simulation. The local browser save remains editable and is not anti-cheat secure. Business and finance state is client-side only.

## Phase 10 implementation slice — NPC daily activity and memory (2026-12-19)
- [x] Give each NPC a daily activity state derived from their job category and a repeating weekly/daily routine.
- [x] Record dated activity/location memories when their routine changes, with bounded memory history.
- [x] Preserve NPC age, wealth, skill, and regional movement simulation.
- [x] Add regression coverage for routine activity and dated memory records.
- [ ] Add schedules with time-of-day blocks, personal goals, needs, household ties, job performance, dynamic travel, and relationship-aware reactions.
- [ ] Add NPC economic decisions and richer long-term memory retrieval.

**Scope note:** Current NPC routines are deterministic daily activity labels, not yet a full autonomous agent or hour-by-hour simulation. Names, jobs, routines, and locations remain compatible game expansions unless explicitly approved as canon.

## Development verification notes
- Branch: `development/phases-8-to-10`.
- Gameplay code has been committed to the development branch; the latest validation run is pending at the time of this ledger entry.
- The first CI pass exposed incorrect expectations in legacy migration and business arithmetic tests. Those expectations were corrected against the actual ledger model; the corrected run must pass before merge.
- Phase 8 remains in progress: magic/sword progression, instructors, styles, practice-sword repair, and controlled sparring exist. Weapon inventory/classes, practical magic disciplines, mastery assessments, and fuller encounter behavior remain incomplete.


## Foundation overhaul — Phase 1: scheduled action time (2026-12-19)

- [x] Add a persisted in-game clock, starting at 8:00 AM and resetting to 7:00 AM after sleep/day rollover.
- [x] Assign time costs to meaningful player actions, including study, training, exploration, social activity, travel, business management, purchases, and events.
- [x] Enforce a 10:00 PM daily activity cutoff; actions that would exceed it are rejected without mutating the original save.
- [x] Add a sleep action, available from 7:00 PM onward or when the player is exhausted (energy 10 or lower).
- [x] Make sleep advance the calendar/world by one day and restore player energy, health, mood, and rest need.
- [x] Replace the player-facing free Advance Day / Advance Month controls with a schedule-aware Sleep / Next Day control.
- [x] Upgrade save schema from v6 to v7 and add v6 migration coverage.
- [x] Add regression tests for action duration, cutoff enforcement, sleep gating, day rollover, and v6 migration.
- [ ] Show estimated time costs directly on individual action buttons and add more detailed daily schedule feedback.
- [ ] Balance action durations and recovery through manual mobile and desktop playtests.
- [ ] Connect employment to actual work shifts rather than treating wages as passive daily income.
- [ ] Replace remaining non-seeded random event rolls as part of the later deterministic world-simulation slice.

**Verification:** Draft PR #2, commit `f4896a08cb624630d1df35defa815fe6571b48b8`, GitHub Actions run `50461489962`: 55/55 Node tests passed and the Vite production build passed. This branch has not been merged or deployed. Manual browser playtesting remains outstanding.

**Scope note:** This is the first schedule foundation, not a complete needs/fatigue simulation. `advanceTime` remains available as an engine simulation/test helper; the player-facing UI no longer exposes free day/month skipping. The static browser save remains editable and is not anti-cheat secure.


## Foundation overhaul — Phase 2: practice XP and diminishing mastery returns (2026-12-19)

- [x] Replace instant +1 magic/swordsmanship skill awards from ordinary training with accumulated practice XP.
- [x] Apply daily diminishing returns per discipline: 100%, 75%, 50%, 25%, then 10% for later sessions that day.
- [x] Apply instructor quality bonuses to practice XP without granting instant skill levels.
- [x] Set the next skill-level threshold to 100 + (current skill level × 25) practice XP.
- [x] Count controlled sparring as swordsmanship practice: successful exchanges award more practice XP than losses.
- [x] Preserve separate magic control/theory and sword technique/footwork records.
- [x] Keep magic labels as ordinary progression labels; official F–SS rank assessments remain separate and unimplemented.
- [x] Upgrade save schema to v8 and migrate v1-v7 training records without losing prior progress or the v7 clock.
- [x] Add bounded validation for practice XP, daily session counts, and last training day.
- [x] Display mastery XP and today's practice count in the Combat & Magic UI.
- [ ] Add formal mastery assessments and technique prerequisites.
- [ ] Add practical spell development, broader magic disciplines, and additional weapon classes.
- [ ] Balance XP thresholds, instructor bonuses, and sparring awards through manual playtesting.

**Scope note:** Practice XP is an early mastery layer. It does not assign F–SS magic ranks, guarantee combat superiority, or replace future practical assessments.


## Foundation overhaul — Phase 3: economy integrity and currency (2026-12-19)

- [x] Replace the price-insensitive demand formula with price elasticity relative to the business reference price.
- [x] Make very high prices reduce customer demand, including zero sales at extreme prices.
- [x] Separate cash flow from accounting profit: revenue less operating costs changes cash, while cost of goods sold affects profit because inventory was paid for when restocked.
- [x] Track inventory purchases separately from cost of goods sold to prevent double-counting restock costs.
- [x] Add owner draws with a working-capital reserve and block draws while business debt remains outstanding.
- [x] Add manual business debt repayment from available business cash.
- [x] Track cumulative owner draws and debt repayments without counting either as revenue or profit.
- [x] Apply the established bronze/silver/gold denominations to player-facing financial values (5 bronze = 1 silver; 500 bronze = 1 gold).
- [x] Upgrade save schema to v9 and preserve existing v7/v8 business ledgers during migration, including legacy backup recovery.
- [x] Add tests for price elasticity, cash flow, restock accounting, owner draws, debt repayment, negative operating profit, currency formatting, and business migration.
- [ ] Expand into suppliers, purchase contracts, multiple ventures, property operating costs, tax/accounting cycles, loans with terms, and market competition.
- [ ] Balance demand elasticity, working-capital reserve, and operating costs through manual playtests.

**Scope note:** Currency amounts are stored as integer bronze units. This is still a single-venture prototype. There is no interest schedule, tax system, supplier network, or multi-company ownership yet.


## Foundation overhaul — Phase 4: seeded world simulation and NPC individuality (2026-12-19)

- [x] Add a persisted world RNG seed and draw counter.
- [x] Replace random event selection and daily event chances with seeded random draws.
- [x] Make chronicle entry IDs deterministic from simulation state.
- [x] Give every NPC an individual routine seed, daily morning/afternoon/evening schedule, and long-term goal progress/status.
- [x] Use job-specific activity pools so students, merchants, healers, guards, growers, artisans, and route planners do not share one generic routine.
- [x] Store schedule snapshots in NPC memories and show schedules/goal progress in the People screen.
- [x] Add seeded, role-weighted travel decisions for NPCs on monthly boundaries.
- [x] Upgrade save schema to v10 and migrate old NPCs with stable routine seeds and a deterministic fallback world seed.
- [x] Add tests for repeatable event rolls, NPC schedule diversity, reproducible daily simulation, and v9 migration.
- [ ] Add more complex household ties, personal needs, relationship-aware reactions, job performance, and autonomous economic decisions.
- [ ] Add multi-day event chains and stronger cause/effect links between NPC goals and player actions.
- [ ] Tune travel frequencies and goal completion pacing through manual playtesting.

**Scope note:** NPCs now have distinct deterministic daily activity schedules and long-term goal progress, but they are not autonomous agents with full decision-making or hour-by-hour path simulation.


## Living Ledger — Phase 1 regional economy foundation (2026-12-20)

- [x] Add a deterministic market foundation for 12 kingdom regions, keeping Vaeldorn, Dravak, and Noxhaven as named canon anchors and the other nine kingdom names pending approval.
- [x] Add 25 goods across food, materials, tools, luxuries, and mana goods.
- [x] Implement demand/supply pricing with 0.6 exponent and 0.25×–4× base-price bounds.
- [x] Limit monthly price movement to 10%; preserve deterministic per-market seeded updates.
- [x] Add trade spread and market-depth functions to prevent frictionless buy/sell loops.
- [x] Add seeded world shock primitives for harvest failure, blockade, war, and dungeon break.
- [x] Add Treasury Stress, gradual recovery, settlement pressure, and debasement eligibility requiring stress >=80, critically low treasury, and exhausted recovery options.
- [x] Integrate ledger into game state, validation, v10→v11 migration, and 30-day monthly simulation ticks while preserving the existing starter shop market.
- [x] Add a Living Ledger overview and Vaeldorn regional price catalog to the Economy screen.
- [x] Add unit and integration tests for market count/catalog, formula clamps, deterministic month tick, spread/depth, shocks, treasury eligibility, settlement, and migration.
- [ ] Verify new tests and production build in GitHub Actions; manual mobile/desktop playtest remains outstanding.
- [ ] Next: connect NPC buyer/seller actors, player inventory/trading, regional route logistics, market events and chronicle notices, credit/interest, taxes/upkeep, and calibrated multi-year simulation.

**Scope note:** This is a connected regional-market foundation, not the full Living Ledger. Player market trades are not yet wired into wallet/inventory UI; kingdom actors and credit/debt remain future slices. The old starter market and business system are preserved.


### Living Ledger playable integration update (2026-12-20)

- [x] Connect player wallet and persistent item inventory to regional buy/sell orders.
- [x] Add buy/sell controls to the Vaeldorn regional price cards.
- [x] Add deterministic monthly NPC merchant activity: 12 seeded orders per regional market tick from farmer, craft guild, caravan, mana broker, household buyer, and toolmaker actor classes.
- [x] Add integration tests for player trading, inventory ownership, invalid orders, and reproducible NPC market activity.
- [ ] CI/build verification is pending for the latest commits. Player market UI currently uses Vaeldorn market; location-to-kingdom mapping and cross-border routes remain to be implemented.


## Phase 24 — Business-to-Ledger integration (2026-12-21)

- [x] Connect player business input purchases to regional market prices and supply.
- [x] Connect production recipes, staffing capacity, payroll, sales, and regional demand/supply.
- [x] Add three NPC-owned producers with finite exchange-pool trading and payroll.
- [x] Bound transaction and production histories; preserve compatible legacy saves.
- [x] Add Business/Economy UI summaries and regression tests.
- [x] Exact-head CI: 153/153 tests, Supabase configuration check, production build passed (run 50758530703).
- [ ] Manual iPhone/desktop playtest remains outstanding.

## Phase 25 — Business ownership and operations expansion (2026-12-21)

- [x] Add four distinct business types and per-type recipes/input ratios.
- [x] Add up to three owned businesses with active-business switching.
- [x] Add role-specific staff, wages, staffing limits, operating costs, and profit/loss reporting.
- [x] Add monthly supplier contracts with price caps, scheduled deliveries, missed-delivery tracking, and cancellation.
- [x] Settle player-business retail revenue and paid operating costs against finite regional buyer liquidity; add idempotent settlement and cash-conservation regression tests.
- [x] Add legacy-save portfolio hydration and strict supplier-contract validation.
- [x] Exact-head CI: 166/166 tests, Supabase configuration check, production build passed (run 50760040470).
- [ ] Manual iPhone/desktop playtest remains outstanding.

## Foundation rebuild — 2026-12-23
- IMPLEMENTED locally: livelihood, 12-school magic, examinations, research, spell creation, combat casting, practical magic, 12 kingdoms / 46 cities, engine travel graph, age-zero new lives, SAVE_VERSION 13.
- PARTIALLY IMPLEMENTED: childhood decision depth, political system.
- NOT merged, NOT deployed, NOT CI-verified, NOT manually playtested.

## Phase 48 — Reputation by audience and faction (2026-12-26)
Implemented on development/phase-48-reputation-audiences from Phase 47. Separate audiences: local-residents, merchants, city-watch, scholars. Evidence-based deltas, monthly decay toward 50, standing thresholds. Tests added. Not merged.



## 2026-12-27 — UI audit and responsive polish
- Branch: `fix/ui-overhaul-dec27`, based on the latest verified Phase 48 feature head.
- Fixed a concrete layout regression: the overview rendered `stats-grid` while the stylesheet only defined `stat-grid`, preventing the four status cards from receiving their intended grid layout.
- Added a consistent screen-header and control hierarchy, minimum 44px touch targets, mobile two-column status cards, safer narrow-screen topbar wrapping, bounded page width, overflow protection, and mobile bottom-sheet refinements.
- Added source-level regression coverage for the overview grid and responsive UI contracts.
- Pending automated validation, review, merge, deployment, and live verification. This branch is not yet published.


## Current release and review status — 2026-12-27
- Published `main`: `a56751da63c2780b03f4446a12fa02eb454ab64c` (December 23, 2026); GitHub Pages deploys from `main`.
- Phase 46, Phase 47, and Phase 48 are consolidated on `development/phase-48-reputation-audiences`; exact-head CI passed 268/268 tests and production build.
- Current UI repair branch: `fix/ui-overhaul-dec27`, based on the Phase 48 head. It fixes the overview status-grid class mismatch, improves responsive layout and touch targets, styles previously unstyled account/secondary-screen elements, and adds UI regression tests.
- Current UI branch changes are not merged or deployed. The latest UI validation is running. Manual mobile/desktop browser playtesting remains outstanding.
- Verified code boundary: Supabase auth and FastAPI cloud-save CRUD exist, but gameplay mutations remain client-side. Do not describe the game as server-authoritative or cheat-resistant.


## Phase 50 — Rumor and information propagation (2026-12-30)
- [x] Add stable source-event rumor IDs and reject duplicate seeding.
- [x] Restrict topics and reputation audiences to approved catalogs.
- [x] Bound active rumor count, strength, route reach, and history; preserve existing records when capacity is full.
- [x] Spread only across explicit canonical road corridors; reduce reliability/strength as rumors travel and age.
- [x] Seed rumors from actual dungeon outbreak events and connect resulting evidence to existing reputation audiences.
- [x] Add deterministic tests for deduplication, validation, capacity, route spread, reputation effects, idempotent monthly retry, and expiry.
- [x] Exact-head GitHub Actions run 1102 succeeded on commit `583a2fd17e606a2d121936dacbc330b392ccb9d5`: npm install, full test suite, Supabase public-key check, and production build passed.
- [ ] Code review and manual mobile/desktop browser playtest.
- Status: implemented and automated-CI verified on draft PR #59; not merged or deployed.
- [ ] Manual mobile/desktop browser playtest.
- Status: implemented on development branch, pending CI/review; not merged or deployed.
