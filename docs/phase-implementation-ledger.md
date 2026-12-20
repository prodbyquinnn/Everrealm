# Everrealm — Phase 1–15 Implementation Ledger

**Build target:** browser-playable fantasy life-simulation RPG  
**Source of truth:** this repository  
**Current integration candidate:** `release/p0-integrity-candidate`, containing the cumulative work from draft PRs #7–#11, P0 integrity corrections, and the completed P1 vertical slices below.  
**Deployed source:** `main` remains unchanged at save schema v10 until the candidate is reviewed and explicitly merged.  
**Release state:** pre-alpha integration candidate; not release-certified.  
**Latest candidate verification:** GitHub Actions run `50473070702` on final candidate head `dfc425e949309b5a22d1f2a1f4a01f56be7bb42f` passed **129/129 tests**, 0 failures, and the Vite production build, including cloud backup/restore and authenticated account-deletion code. Historical test counts below describe earlier snapshots.

## P0 integrity work in progress
- [x] Create a single integration candidate from the cumulative PR #7–#11 stack without changing main.
- [x] Replace implicit event relationship rewards with explicit NPC targets.
- [x] Reject event choices whose negative money effect cannot be afforded.
- [x] Track completed one-time events and limit event searches to once per in-game day.
- [x] Require NPC presence for targeted social actions and disable unavailable UI actions.
- [x] Disable completed credential and already-owned property controls.
- [x] Rotate the previous valid save into the backup slot before writing the next save.
- [ ] Complete CI validation and review migration fixtures for schema v14.
- [ ] Manually playtest the integration candidate on mobile and desktop.
- [ ] Consolidate the stacked draft PRs into one reviewable candidate PR; no merge or deployment until approved.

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
| 8 | Magic & mastery | In progress | Structured magic control/theory training, swordsmanship technique/footwork, five weapon classes, inventory, condition, repairs, class proficiency, styles, instructors, and sparring foundations; practical spell casting and official F–SS assessments remain future work |
| 9 | Economy & personal finance | Implemented prototype | Wallet, bronze/silver/gold formatting, price-sensitive business ledger, supplier agreements, fixed-interest loans, market cycles, worker payroll, property upkeep, and personal finance; employment wages remain daily rather than shift-earned |
| 10 | NPC profiles, routines & memory | Implemented prototype | Eight named NPCs, seeded schedules, goals, needs, job-performance tracking, household groupings, and bounded memories; availability and full autonomous simulation remain limited |
| 11 | Relationships, reputation & influence | Implemented prototype | Familiarity, trust, respect, relationship stages, shared moments, influence milestones, regional reputation, and organization standing |
| 12 | World map & discovery | Implemented prototype | Eight Vaeldorn districts, connected route graph, visited locations, seeded landmark discovery, and discovery journal |
| 13 | Events, consequences & chronicle | Implemented prototype | Authored choice events and chronicle; P0 work adds explicit NPC relationship targets, affordability checks, one-time completion tracking, and daily event-search limits |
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
- Browser localStorage save with rotating previous-valid-save backup, schema v1→v14 migration, and manual JSON export/import; PWA manifest and lightweight offline shell/asset cache; no cloud backup or cross-device sync.
- Time and NPC simulation are simplified discrete ticks, not a full persistent world server.
- NPC schedules, memory, business operations, organization governance, school terms, and job promotions are starter simulations.
- Business now has a cash-flow ledger, inventory, price elasticity, payroll, supplier agreements, loans, market cycles, and upkeep; employee productivity, supplier reliability effects, multi-venture ownership, and deeper market competition remain incomplete.
- Property ownership is recorded and recurring upkeep is charged; housing needs, furnishing, variable maintenance, and construction are not yet simulated.
- The economy uses bronze, silver, and gold denominations; market prices and business conditions are still prototype-scale.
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


## Phase 8 extension — weapon classes and equipment ownership (2026-12-19)

- [x] Add a compatible-expansion weapon catalog: sword, spear, dagger, staff, and greatsword.
- [x] Give each class distinct abstract power, speed, durability, repair cost, and proficiency identity.
- [x] Add owned weapon inventory, purchase, equip, condition tracking, and equipped-weapon repair.
- [x] Award technique practice to the currently equipped weapon's class-specific proficiency.
- [x] Make controlled sparring account for equipped class proficiency and abstract weapon attributes.
- [x] Keep sword-style bonuses exclusive to sword-class equipment.
- [x] Migrate v10 saves to v11 without losing existing practice-sword condition or proficiency.
- [x] Add regression tests for purchasing, equipping, class-specific training, sparring, repair, and legacy migration.
- [ ] Add class-specific instructors, advanced forms, weapon crafting, quality grades, and material requirements.
- [ ] Add more weapon families and meaningful magic-focus staff interactions.
- [ ] Balance weapon prices, durability, repair economics, and combat scoring through manual playtests.

**Scope note:** Weapon attributes are abstract game values. This is a compatible Everrealm expansion, not a claim about manhwa canon weapon styles or institutions. The sparring model remains a foundation, not the full combat system.


## Phase 11 slice — relationship quality, regional reputation, and influence (2026-12-19)

- [x] Separate NPC relationship bond from familiarity, trust, and respect.
- [x] Add recognizable relationship stages from Stranger through Trusted Friend.
- [x] Add distinct Talk, Listen, and Encourage interactions; repeated same-day interactions have diminishing bond and quality gains.
- [x] Record shared moments, interaction dates, and NPC reactions in bounded memories.
- [x] Award influence at relationship milestones, independently of player wealth.
- [x] Track reputation by region alongside global reputation.
- [x] Record organization standing separately from membership and global reputation.
- [x] Upgrade saves to v12 and preserve v11 relationship values during migration.
- [x] Add regression tests for interaction dimensions, diminishing returns, influence milestones, regional reputation, organization standing, and v11 migration.
- [ ] Expand organization participation into contribution, role, and responsibility systems.
- [ ] Add richer NPC-to-NPC social ties and reputation propagation through networks.
- [ ] Add more varied social events and long-term relationship consequences; tune through manual playtesting.

**Scope note:** This is the first tested social-graph slice. It tracks the player's relationship quality with individual NPCs and institutional standing, but it is not yet a full NPC-to-NPC graph or a broad reputation simulation. Influence is earned through relationships and organization membership, not wealth.


## Phase 12 slice — regional routes and landmark discovery (2026-12-19)

- [x] Add a data-driven local route graph connecting the existing Vaeldorn districts.
- [x] Require travel to follow a directly mapped route; players can move through connected districts to reach farther locations.
- [x] Track visited locations separately from unlocked destinations.
- [x] Add two compatible-expansion landmarks to each of the eight existing local districts.
- [x] Make exploration reveal one previously undiscovered local landmark using the persisted seeded RNG.
- [x] Record discoveries in the persistent world state and chronicle; repeated exploration cannot award the same discovery or repeat exploration skill gains after the local catalog is complete.
- [x] Add regional map, known-road, local-progress, and discovered-landmark UI.
- [x] Upgrade saves to v13 and migrate v12 relationship/social progress plus default map state.
- [x] Add regression tests for deterministic discoveries, route navigation, duplicate prevention, and v12 migration.
- [ ] Add larger regional maps and more regions only after canon and world-map scope are confirmed.
- [ ] Add travel costs, journey time, hazards, services, and local event hooks as separate tested systems.
- [ ] Tune route costs and exploration pacing through mobile/desktop playtesting.

**Scope note:** This is a Vaeldorn-only map and discovery slice. The route graph and landmarks are compatible Everrealm expansions, not new manhwa canon kingdoms or institutions. It does not yet implement continent-scale navigation, travel hazards, or a full exploration encounter system.


## Release integrity — P0 candidate gate (2026-12-19)

- [x] Consolidate the stacked Phase 8–12 work into one reviewable candidate targeting `main`.
- [x] Apply explicit NPC targets to event relationship effects.
- [x] Reject unaffordable negative-money event choices before applying any rewards.
- [x] Record resolved one-time events and prevent repeat farming.
- [x] Limit event searching to one attempt per in-game day.
- [x] Require a targeted NPC to be present for a social interaction.
- [x] Disable course controls after the credential is earned and property purchase controls after ownership.
- [x] Upgrade save schema to v14 and migrate supported v1–v13 saves.
- [x] Rotate the previous valid v14 save into the backup slot before writing the next save.
- [x] Add regression tests for P0 event integrity, social location, backup rotation, and v13-to-v14 migration.
- [x] Pass latest-head CI: 109/109 tests, 0 failures, and Vite production build successful.
- [ ] Complete manual mobile and desktop playtesting before release approval.

**Scope note:** P0 integrity fixes are implemented and automated checks pass on the draft release candidate. This is not a merge or deployment approval. Main remains unchanged. Shift-based employment, useful worker output, practical spell casting that consumes mana, and a more flexible business-price control remain separate design/implementation work; they are not silently treated as fixed by this P0 pass.


## P1 — Completed vertical slices (2026-12-19)

| Milestone | Implementation status | Automated verification | Remaining release gate |
|---|---|---|---|
| 1. Shift-based employment | Implemented: workplace attendance, four-hour shifts, start-window/workday/energy checks, wages and experience only after completed work, missed-shift tracking and performance impact. | Included in candidate test suite. | Manual mobile/desktop playtest and balance review. |
| 2. Productive business workers | Implemented: workers add service capacity, fulfill otherwise-unserved customer demand, carry payroll costs, and are visible in the Business UI. Legacy workers are normalized during migration. | Direct economy and engine-level next-day output tests included. | Manual business-economy playtest and balance review. |
| 3. Practical spellcasting | Implemented: mana pool scales with magic skill; rest/day/sleep recovery; casting checks learned spell, skill, mana, energy, time, and target presence; all eight starter spells have gameplay effects. | Cast success/failure, mana cost, recovery, effect, and v16→v17 migration tests included. | Manual magic/UI playtest and balance review. Official F–SS rank assessments remain future work. |
| 4. Flexible business pricing | Implemented: editable 1–1,000 bronze UI input; engine enforces bounds and existing price elasticity changes demand. | Boundary and rejection tests included. | Manual mobile form and economy balance review. |
| 5. Guest-first accounts and cloud saves | Client and backend code present: no forced signup, local guest play, passwordless email link, optional Google/Apple OAuth, guest-save copy into a new slot, cloud slot list/load/update/delete, five-version backup/restore, RLS schema, stale-update conflict protection, and authenticated account-deletion Edge Function. | Cloud payload/version/guest-safe tests included; live backend operations are not testable until configured. | **Activation pending:** create/configure Supabase project, apply schema, deploy deletion function, enable providers and redirect URLs, add public URL/anon key to build environment, then test real email/OAuth, backup/restore, deletion, and cross-device sync. |

### Account and cloud-save security boundaries

- Guest play remains available without an account or network connection.
- Linking a guest world inserts a new cloud slot; it never overwrites an existing account save.
- The Supabase `cloud_saves` table is protected by row-level security and ties every row to `auth.uid()`.
- Save payloads retain their game schema version and use the normal migration/validation path when loaded.
- Updating an existing cloud slot uses its last-seen `updated_at` timestamp as an optimistic concurrency guard. A stale client cannot silently replace a newer version.
- Everrealm stores no player passwords. Supabase Auth handles email verification and optional OAuth.
- Cloud persistence is not server-authoritative anti-cheat. Redeem codes, competitive balances, multiplayer, and valuable online progression still need trusted server-side game rules.
- Account deletion is implemented as an authenticated Supabase Edge Function; deployment and live verification remain pending. Cloud backups retain the five most recent prior slot versions. Data minimization, export/deletion policy wording, and optional MFA remain future security work.

### Optional sound-effects side task

- [x] Add short synthesized action feedback sounds for successful actions, spell casts, travel, and rejected actions.
- [x] Add a visible mute/unmute control and persist the preference locally.
- [x] Use browser Web Audio synthesis rather than external audio assets, keeping the feature small and respecting browser user-gesture audio rules.

### Current verification and release gate

- [x] GitHub Actions run `50472712044` passed **129/129 tests**, 0 failures, and Vite production build on code commit `c87f1423171542df13acc070cdddbc65d395bde0`.
- [x] Guest-first account client, Supabase schema, five-version backup/restore, account-deletion function, optional SFX, and all four other P1 system slices are present in the candidate.
- [x] Re-run CI against the final documentation-updated candidate head, including the new backup and account-deletion code: Actions run `50473070702`, 129/129 tests and production build passed.
- [ ] Complete manual iPhone/mobile and desktop browser playtests, including real Supabase provider setup and two-device cloud-save conflict testing.
- [ ] Run DeepSeek's independent full-project review only after the above milestones are complete; then triage and fix valid findings.
- [ ] Keep PR #12 draft and unmerged until Quinn explicitly approves merge/deployment.

**Release truth:** PR #12 remains a draft integration candidate. Main and the deployed site are unchanged. The five P1 implementation slices are code-complete in the candidate, but account activation and manual playtesting remain external gates.


### Final static review checkpoint — 2026-12-19

- [x] Trace the remaining `punycode` warning: diagnostic `npm ls punycode --all` returned empty; warning occurs in external `actions/setup-node@v5` runtime setup/cleanup, not in the Everrealm dependency tree or app scripts.
- [x] Remove temporary diagnostic-only workflow step.
- [x] Make cloud-save `updated_at` database-owned with a trigger in both `supabase/schema.sql` and the versioned migration.
- [x] Latest candidate head `0d8a21e8a12b05a72f4ddbbc1e007fcba69dfa07`: push run `50473565403` and PR run `50473568956` both pass **129/129 tests**, zero failures, and production build.
- [x] Production chunks are below the 500 kB warning threshold; previous Node 20 action deprecation is gone.
- [ ] Manual iPhone/desktop playtests and live Supabase integration remain separate release-verification gates.
- [ ] Send the current full candidate to DeepSeek for final independent code review; fix valid findings and rerun CI before release approval.

**Review distinction:** DeepSeek can review the source and schema now. Its review does not replace real browser testing or live Supabase authentication/cloud-save verification.


## 2026-12-19 — DeepSeek final review remediation (verification pending)

- Reviewed DeepSeek's read-only audit against the exact reviewed commit `ed06bd496e4f15d82748e17b11137aabd32ada45`.
- Disconfirmed the reported v11–v16 migration blocker: `migrateSave` at that exact commit already accepts versions 1–16 and upgrades to v17. Keep a v16 regression fixture; do not patch a nonexistent guard defect.
- Fixed caller-controlled action energy: `act()` now derives costs from an engine-owned action map, preserving intentionally free actions while preventing `energy: 0` from bypassing training, sparring, work shifts, or other costed actions.
- Fixed partial NPC schedule migration by filling each missing time slot from generated defaults.
- Tightened save validation for catalog job salary, unknown weapon-condition keys, and relationship-map entries while preserving organization membership flags.
- Prevented paying a supplier-contract fee when the current unit cost is already at the minimum and no discount can be delivered.
- Added five regression tests covering these cases.
- Changes committed to `release/p0-integrity-candidate`; latest remediation commit `942496e92b3ca025439bfa1ecc996c1ef742b55e`.
- Fresh CI has not yet been observed for this commit. Do not report the new tests or production build as passing until GitHub Actions validates this exact head.
- Main and deployed Pages remain untouched; PR #12 remains draft/unmerged.


## 2026-12-19 — Remediation CI passed

- Fixed the two regressions caught by the first remediation CI run: NPC schedule migration now preserves the schedule day field, and travel retains its existing 8-energy cost with matching UI availability checks.
- Latest candidate head: `ad276ef7c375329d5c87957dddf10b3a03bbab1b`.
- Push validation run `50474407546` and PR validation run `50474412099` both completed successfully: **134/134 tests passed, 0 failures; Vite production build passed**.
- The non-fatal Node `punycode` deprecation warning still appears in the external Actions runtime; it is not a project dependency (`npm ls punycode --all` was empty on the prior diagnostic run).
- Main and deployed Pages remain untouched. PR #12 remains open draft and unmerged. Manual browser and live Supabase tests remain outstanding.


## 2026-12-19 — Exact documentation-head verification

- Documentation-updated candidate head `c13071ea21fb88abcbd9e679dee2bcb7042955fe` passed push run `50474466657` and PR run `50474468835`.
- Both runs completed successfully: **134/134 tests passed, zero failures, and Vite production build passed**.
- The DeepSeek remediation is verified at code head `ad276ef7c375329d5c87957dddf10b3a03bbab1b`; this documentation-only head also passed the same checks.
- Manual desktop/iPhone browser testing and live Supabase integration remain outstanding. PR #12 remains draft/unmerged; main and deployed Pages remain untouched.
