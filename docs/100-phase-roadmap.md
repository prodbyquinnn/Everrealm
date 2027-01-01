## Phase 47 note (2026-12-25)
Taxes, public spending and treasury services implemented on development/phase-47-treasury-services from Phase 46 logistics. Bounded 1.5% tax from existing NPC actor cash and business operating receipts is transferred into kingdom treasuries (no money creation). Public services spend existing treasury funds to reduce stress and route risk. Monthly engine tick runs after governance. Money conservation asserted in tests. Phase 48 not started. Diplomacy gameplay remains deferred.

## Phase 46 note (2026-12-24)
Regional trade routes and logistics expansion implemented on development/phase-46-logistics from current main. Canonical corridors for 12 ledger kingdoms (Vaeldorn, Dravak, Noxhaven + 9 pending placeholders). Capacity, risk, disruption, and merchant shipments move goods between markets with conservation (bounded risk loss only). Monthly engine tick runs logistics after market months. Tests 256/256, production build passed. Phase 47 not started. Diplomacy gameplay remains deferred.


## Phase 45 note (2026-12-23)
Currency confidence, exchange, and credit implemented locally. Phases 42–44 remain unpublished. Phase 46 has not started. Diplomacy gameplay remains deferred.

## Phase 43 note (2026-12-23)
Guilds, contracts, and expeditions implemented locally on development/phase-43. Phase 44 has not started.

## 2026-12-23 — Foundation correction II
Fixed void double self-damage and unknown NPC teleport. Added childhood UI, magic casting UI, functional conditions, livelihood branches, NPC graph steps, and river groundwork.
# Everrealm — 100-Phase Development Roadmap

## Current status snapshot — 2027-01-01
- Main: `37c6270bc812819be7c800f9476d32627fa325ec` (December 29 UI contrast fix); main validation run 1095 and Pages deployment run 118 succeeded. No production change was made by the January 1 development session.
- Phases 46–49 are merged into main through PRs #56–#58 and the Phase 49 merge. Phase 50 is implemented on `development/phase-50-rumor-mainline-dec30`, PR #59; exact-head Actions run 1102 succeeded (tests, Supabase public-key check, and production build).
- PR #59 remains open as draft and is not merged or deployed. Manual mobile/desktop playtesting remains outstanding. Phase 51 is the next sequential milestone after Phase 50 review; diplomacy gameplay remains deferred.


## Foundation correction note (2026-12-23)
Phases 27–38 and 41 remain the foundation scope. The correction milestone closed the audit gaps in magic regeneration, efficiency, school effects, childhood decisions, combat consequences, Vael River course, NPC location safety, and livelihood monthly outcomes. Phase 42 has not started.

**Strategy:** Claude Independent Full-Game Audit & Expansion Masterplan, approved by Quinn on 2026-12-20.  
**Explicit exclusion:** No 3D map. Keep map presentation compatible with the existing 2D/text-first, phone-first game.  
**Development branch:** `development/100-phase-sprint-1-10`  
**Master rule:** This roadmap reorganizes and sequences work. It does not erase earlier progress, approved canon, launch goals, or feature standards. Existing implementation must be audited and mapped, not blindly rebuilt.

## Creative Director decisions and non-negotiable scope

- Preserve all previously approved Everrealm systems, canon, gameplay pillars, and standards.
- Twelve kingdoms remain in scope. Only Vaeldorn, Dravak, and Noxhaven are named canon anchors in the current code. The other nine identities remain pending Creative Director approval.
- Launch magic target remains **12 distinct magic types, each with 6–11 spells**. A two-school prototype is an engineering vertical slice only, never a reduction in launch scope.
- Preserve the highest-rank spell-creation goal. Build a controlled, balanceable SS spell blueprint/workshop system.
- Preserve player freedom to combine lifestyles and professions; do not lock the player into a single class or permanent career path.
- Preserve canon-character identities and protected continuity. Simulation must not silently rewrite canon ages, relationships, deaths, milestones, or political outcomes.
- **No 3D map.** Map UX improvements may use 2D, regional, node-based, or text-first presentation.
- Defer, do not silently delete: real-time combat, runtime LLM-generated NPC dialogue, full-detail simulation of every NPC in all kingdoms, premature multiplayer economy, and advanced online competition. Reconsider only when foundations justify them.
- Account system is approved as a core player feature: email/password registration, password recovery, secure cloud saves, private feedback, and two separate life slots per account with switching. Extra life slots may become an optional paid upgrade later, but no monetization is enabled now. Account/cloud-save release remains subject to trusted server authority and external provider configuration. Client-only identity is never represented as secure authentication.
- Never mark work verified without exact-head CI or equivalent repeatable evidence. Manual phone/desktop playtesting remains a separate gate.
- Main remains protected. No merge, deploy, or publication is authorized by this roadmap.

## Development eras

- **Phases 1–14 — Backend and simulation foundation:** critical integrity, deterministic world simulation, event/state architecture, storage/migrations, and test infrastructure.
- **Phases 15–30 — Main systems:** NPC life, households, world presence, economy integration, magic, player progression, careers, businesses, property, and core UX.
- **Phases 31–45 — System expansion and side features:** deeper magic, equipment, combat, dungeons, guilds, politics, FX, credit, crafting, and advanced business/trade.
- **Phases 46–70 — Fixes, UI, optimization, polish, and remaining systems:** responsive UX, accessibility, audio, balance, performance, content integration, save recovery, and systemic QA.
- **Phases 71–100 — Localization, final fixes, release readiness, publication:** localization, final verification, security/integration tests, release candidate, launch, and post-launch monitoring.

## Phase status snapshot — 2026-12-20

| Phase | Deliverable | Status | Evidence / next action |
|---|---|---|---|
| 1 | Twelve-kingdom / 25-good seeded Living Ledger foundation, regional markets, pricing clamps, player trade, NPC trade records | Implemented; predecessor-branch CI passed | Map existing implementation; do not rebuild. |
| 2 | Treasury stress bands, critical reserve assessment, recovery gate, fiscal recovery, settlement snapshots | **Verified** | 88/88 tests and production build passed on commit `1c8838a`; Actions runs 50673788913 and 50673784649. |
| 3 | Regional shock lifecycle, active/recovered records, explicit recovery, deterministic month aging | **Verified** | Exact-head Actions run 50680257673 on `ac2122b467ce2f060615f49a93f66064f5cbaa7b`: 92/92 tests and production build passed. |
| 4 | Scheduled seeded world-economy tick | **Verified** | Exact-head Actions run 50680481124 on `9cf6f80b6f58d5e1a21035e9359284b62ef1ee76`: 96/96 tests and production build passed. |
| 5 | Household-lite demand model | **Verified** | Exact-head Actions run 50680796857 on `133c9bcaeeacf6b13a17ea5984623afbd8bbfab9`: 99/99 tests and production build passed. Affordability envelopes do not create currency or claim real purchases. |
| 6 | Budgeted NPC market actors | **Verified** | Six stable actor profiles, budgets, preferences, inventory, finite exchange pool and deterministic transaction records; actor-money conservation tested. Included in exact-head run 50681872675. |
| 7 | Mana goods and mage-labor market | **Verified** | Generic mana scarcity drives monthly mage-labor openings and F–SS wage bands without inventing magic-school canon. Included in exact-head run 50681872675. |
| 8 | Economic shock consequence integration | **Verified** | Typed shock/recovery events update markets, households, treasury and routes; route closures restrict caravans; events sync into the world chronicle once. Included in exact-head run 50681872675. |
| 9 | Player-facing market and bulletin UI | **Verified** | Economy screen surfaces household affordability, unmet demand, route risk, actor finances/trades, mage labor and regional bulletins. Production build passed in exact-head run 50681872675. |
| 10 | Multi-year economy calibration and conservation QA | **Verified** | Deterministic 36-month calibration across 12 kingdoms and 25 goods checks actor-money conservation, prices, supply, demand and household affordability. Included in exact-head run 50681872675. |


## Phases 11–16 implementation checkpoint — 2026-12-21

Foundation slices added on the development branch:
- regional-state.js: validated generic regional vectors, bounded updates, revision tracking and stable-key snapshots.
- world-events.js: typed/versioned event records, stable ID collision protection, bounded event history and idempotent consumer state.
- command-validation.js: engine-side command catalog validation and cost/time lookup; this is a foundation helper and does not yet replace every legacy action path.
- save-integrity.js: canonical serialization, integrity checksum envelope, schema guard, migration hook and deterministic command replay helper.
- npc-routines.js: NPC presence resolution, schedule fallback, co-location interaction gate and event-tagged movement.
- living-world-foundations.test.js: regression coverage for these contracts and failure cases.

**Status discipline:** These are implemented foundation slices for phases 11–16, not a claim that the complete shared-world architecture is finished. Full integration into the legacy engine, live schedule/location simulation, migration of existing saves to the envelope, and browser/mobile smoke testing remain follow-up work. Exact-head CI must pass before marking them verified.

## Phases 1–14 — Backend and simulation foundation

| Phase | Deliverable | Acceptance criteria |
|---:|---|---|
| 1 | Living Ledger base: 12 regional market records, 25 goods, seeded pricing, player trade, bounded price movement, NPC trade records | Deterministic seeds; valid schema; price bounds; trade accounting; legacy-save compatibility. **Mapped to existing implementation; predecessor CI passed.** |
| 2 | Treasury stress and fiscal recovery model | Crisis bands; low-reserve gate; recovery exhaustion; validated recovery; settlement snapshots; regression tests. **Verified at recorded commit.** |
| 3 | Regional shock lifecycle and recovery integrity | Shock cause/ID/status; bounded history; valid recovery; active duration increments correctly; deterministic replay. **Verified on `a5c2fd2d1f67e8688732fb58159be4dedbb99fcc`; Actions run `50679996383` passed tests and production build.** |
| 4 | Scheduled seeded world-economy tick | World clock advances each regional economy exactly once at defined month/year boundaries; no duplicate or skipped settlement; shocks age and expire/require resolution according to explicit rules. **Verified on `9cf6f80b6f58d5e1a21035e9359284b62ef1ee76`; Actions run `50680481124`, 96/96 tests and production build passed.** |
| 5 | Household-lite demand model | Regional population cohorts create bounded food, material, service, and mana demand; household spending is budget-limited; no infinite demand or money creation. **Initial implementation in progress:** affordability envelopes and smoothed market-demand signals; no real transactions until actor/merchant ledgers are connected. Exact-head CI pending. |
| 6 | NPC market actors with budgets and preferences | Actor profiles have budgets, needs, preferred goods, stock/affordability limits, monthly decision caps, stable IDs, and auditable transactions. |
| 7 | Mana goods and mage-labor market foundation | Mana goods supply/demand and mage labor demand/wages respond to scarcity and approved rank data; bounded deterministic behavior. |
| 8 | Consequence integration for economic shocks | Shock effects update regional supply, treasury stress, route risk, relevant NPC/household state, and chronicle/event records exactly once. |
| 9 | Player-facing market and world bulletin UI | Regional prices, trends, scarcity, active events, rumors/warnings and treasury context are readable; responsive mobile/desktop layout; no hidden-state dump. |
| 10 | Multi-year economy calibration and conservation QA | Seeded multi-year runs; commoner household affordability/survival metrics; wealth concentration and price bounds; money-source/sink audit; exploit tests; limitations documented. |
| 11 | Shared regional-state model | Each region has validated state vectors such as safety, prosperity, food security, route risk, unrest, and mana conditions; only supported, canon-compatible variables are activated. **Foundation module implemented; existing regional economy not yet fully migrated onto it.** |
| 12 | Deterministic world-event bus and event history | Typed, versioned events with stable IDs, scope, source, timestamps/ticks, and idempotent consumers; append-only audit history with bounded archival strategy. **Foundation module implemented: typed event validation, stable IDs, collision detection, bounded history, exactly-once consumer helper. Full cross-system adoption remains.** |
| 13 | Player/world state separation and command validation | Commands validated by the engine; engine owns costs, time, location, inventory and action requirements; UI cannot supply trusted prices, costs, or energy values. **Foundation validator and canonical action-cost lookup implemented; existing engine still needs full adoption and player/world separation.** |
| 14 | Persistence, migration, replay, and test foundation | Versioned pure migrations; backup/restore recovery; corruption handling; deterministic replay fixtures; independent random streams; browser smoke-test harness; performance budgets. **Pure save envelope, canonical checksum, integrity validation and deterministic command replay helpers implemented; migration registry and browser smoke harness remain to be integrated.** |

## Phases 17–22 implementation checkpoint — 2026-12-21

Added `src/game/npc-simulation.js` and tests, then integrated its daily tick into `engine.js`:
- Tier classification distinguishes distant/cohort, local, player-relevant, and explicitly canon-protected NPCs. This bounds detail for current seeded NPCs; a statistical world-population cohort system is still future work.
- NPC memory records are dated and capped at 24; goal and lifecycle events append memory entries.
- Weekly goal progression can produce persistent completion outcomes and trigger compatible job progression.
- Each NPC has a household ledger with income, expenses, cash, savings, and arrears. Daily settlement pays only from available cash and records unpaid expenses.
- NPC age progression is deterministic; records marked `canonProtected` or `canon-approved` are excluded from autonomous aging.
- NPC employment records track job title, wage, tenure, and performance. Goal completion may change a job title, while employer/qualification/competition systems remain future work.
- Engine persists bounded NPC outcome and household settlement histories and surfaces goal/employment events in the chronicle.

**Caution:** Current household wage/expense values are transparent simulation estimates derived from NPC wealth/job category. They are not yet linked to a real employer treasury or NPC business accounting. This batch is implemented; exact-head CI and full playtest remain verification gates.

## Phases 15–30 — Main gameplay and living-world systems

| Phase | Deliverable | Acceptance criteria |
|---:|---|---|
| 15 | NPC location and presence model | NPCs occupy valid locations; movement and presence are consistent with time, travel and interaction rules. **Presence resolver, location validation, co-location interaction gate and event-linked movement helpers implemented; existing engine interactions still need full adoption.** |
| 16 | NPC schedule simulation | Daily schedules resolve into actual activities and locations; conflicts and missed schedules have deterministic fallback behavior. **Stored-schedule resolution and deterministic fallback helpers implemented; engine-wide schedule-to-location integration remains.** |
| 17 | Tiered NPC simulation architecture | Distant population cohorts, nearby scheduled NPCs, detailed player-relevant NPCs, and protected canon-character handling; simulation cost remains bounded. **Implemented in NPC daily tick with tier classification; broader statistical population cohorts still pending.** |
| 18 | Persistent NPC memory and relationship consequences | Memories are dated, scoped, bounded and relevant; relationships change only from valid events and interactions. **Bounded dated memory helper and goal/lifecycle memory records integrated; deeper relationship consequence mapping remains.** |
| 19 | NPC goals that create world outcomes | Completed goals create real state changes such as jobs, shops, travel, training or relationships; no cosmetic-only completion. **Goal completion now emits persistent outcome records and can trigger employment progression; NPC business creation remains future integration.** |
| 20 | Household and personal finance model | NPC households have income, expenses, savings, needs and bounded budgets; money accounting is conserved. **Per-NPC household ledger, daily income/expense settlement and arrears records integrated. Current wages/expenses are calibrated estimates, not yet tied to employer treasury ledgers.** |
| 21 | NPC life-cycle foundations | Age progression, life milestones, household formation and job changes operate under approved world rules; canon characters are protected. **Age progression and birthday memory added; records explicitly marked canon-protected skip autonomous aging. Household formation remains future work.** |
| 22 | NPC employment and career ecosystem | Employers, vacancies, qualifications, wages, promotions and job competition connect to actual NPC and regional state. **Employment records and goal-based job progression integrated; employer vacancies, qualification gating and job competition remain.** |
| 23 | Migration and population movement | NPC cohorts and eligible individuals move in response to safety, work, household and regional conditions; travel constraints apply. |
| 24 | Business-to-Ledger integration | Player and NPC businesses purchase inputs, produce goods/services, employ workers, set prices, sell stock and affect regional supply/demand. |
| 25 | Business ownership and operations expansion | Multiple business types, roles, operating costs, suppliers, contracts, stock, staffing and profit/loss reporting; no passive money exploits. |
| 26 | Housing, property and upkeep | Renting, buying, occupancy, maintenance, property income and local services affect household finances and regional demand. |
| 27 | Player livelihood and flexible progression | Employment, business, crafting, education, adventure, household and social standing can be combined without a forced class lock. |
| 28 | Core magic data model | Distinct schools/affinities, mana capacity/regeneration, control, efficiency, school mastery, spell mastery and official F–SS progression are separate validated concepts. |
| 29 | Two-school magic vertical slice and practical casting | Two representative schools prove training, casting, mana cost/recovery, effects, requirements and progression. This is a prototype gate, not the launch catalog. |
| 30 | Core player UX integration | Unified inventory, status, skills, journal, map/navigation (2D/text-first only), market, NPC profiles and world bulletin; mobile-first usability. |

## Phases 31–45 — Expansion and side features

| Phase | Deliverable | Acceptance criteria |
|---:|---|---|
| 31 | Expand magic to all 12 approved types | Twelve distinct schools, each with approved identity and 6–11 launch spells; consistent data and validation. |
| 32 | Magic ranks, examinations and licensing rules | F–SS progression and any examinations/licensing follow approved canon and are implemented consistently. |
| 33 | SS spell blueprint/workshop system | High-rank creation using bounded components, effect/target/range/area/duration/delivery/power constraints, research, costs and validation. |
| 34 | Spell research, learning and balance | Learning sources, instructors, research materials, mastery and spell balance; no unrestricted unbounded spell effects. |
| 35 | Item, equipment and durability foundations | Typed equipment, requirements, stats, condition, repair, ownership and save validation. |
| 36 | Crafting and production professions | Recipes, inputs, quality, labor/time, tools, outputs and market effects; production respects economic conservation. |
| 37 | Encounter-based combat engine | Deterministic text-first encounters, turn resolution, action costs, status effects, defense and retreat; no real-time combat requirement. |
| 38 | Weapons, armor and combat progression | Weapon classes, styles, proficiency, armor, durability and meaningful progression with balance tests. |
| 39 | Party and companion encounters | Parties up to the approved limit, role interactions, companion behavior and encounter validation. |
| 40 | Injury, recovery and medical services | Persistent non-graphic injury/status model, treatment, recovery time and costs; integrates with schedules and careers. |
| 41 | Dungeon structure and classification | Dungeon regions, tiers, threats, exploration state, resources and approved rank relationships. |
| 42 | Dungeon pressure and outbreak consequences | Neglected dungeons accumulate bounded pressure; clearing reduces it; outbreaks emit world events affecting safety, routes, guilds and economy. |
| 43 | Guilds, contracts and expedition systems | Membership, ranks, contracts, rewards, supplies, parties, expedition time and outcomes; guild actions affect world state. |
| 44 | Kingdom governance and political simulation | Gradual government decisions, budgets, public works, diplomacy and regional responses; canon-sensitive structures require approval. |
| 45 | Currency confidence, foreign exchange and credit | Coin confidence/fineness and exchange rates are bounded; lending uses liquidity, risk, assets, repayment/default and anti-exploit tests. |

## Phases 46–70 — Fixes, UI, optimization, polish and remaining systems

| Phase | Deliverable | Acceptance criteria |
|---:|---|---|
| 46 | Regional trade routes and logistics expansion | Route capacity, travel time, risk, disruptions and merchant logistics affect goods movement consistently. |
| 47 | Taxes, public spending and treasury services | Tax sources, public spending, services and treasury stress connect to household/business/region outcomes. |
| 48 | Reputation by audience and faction | Separate audience/faction reputation, evidence-based changes, thresholds and decay/repair rules. |
| 49 | Guilds, noble houses and social standing expansion | Ranks, obligations, favors, promises, privileges and consequences; no canon conflicts. |
| 50 | Rumor and information propagation | Rumors originate from actual events, travel through plausible channels, vary by knowledge and can be inaccurate without becoming arbitrary. |
| 51 | Kingdom bulletin and chronicle expansion | Player-facing reports summarize verified world events and their consequences with traceable event IDs. |
| 52 | Seasons, festivals and calendar layer | Seasonal effects and festivals are data-driven, region-aware and canon-compatible. |
| 53 | Education and qualifications integration | Courses, credentials, instructors and examinations unlock valid jobs, services, guild paths or magic progression. |
| 54 | Player housing, household and legacy expansion | Player household, dependents, property and long-term progression use explicit rules and opt-in/approved canon boundaries. |
| 55 | NPC business competition and market depth | NPC businesses respond to demand, prices, supply, labor, quality and competition; outcomes are auditable. |
| 56 | Player business analytics and management UX | Clear finances, inventory, staff, suppliers, pricing, contracts and forecasts without exposing hidden implementation state. |
| 57 | Quest and multi-day event chains | Objectives, prerequisites, deadlines, consequences and failure recovery use shared events and persistent state. |
| 58 | World discovery and regional activity content | Discoveries, local services, events and travel opportunities reflect regional conditions; map remains non-3D. |
| 59 | Audio ambience and SFX expansion | Optional contextual ambience and action SFX, volume controls, mute, performance and accessibility checks. |
| 60 | Animation and presentation polish | Lightweight UI/world feedback only where it improves clarity; respect mobile performance and reduced-motion settings. |
| 61 | Mobile-first responsive UX pass | Navigation, touch targets, scrolling, dialogs and forms work on supported phone sizes. |
| 62 | Desktop UX pass | Layout, keyboard navigation, panels and scaling work on desktop. |
| 63 | Accessibility pass | Contrast, focus, labels, screen-reader semantics, reduced motion and readable status feedback. |
| 64 | Onboarding and help system | New players understand time, needs, progression, saving, travel, economy and core actions. |
| 65 | Save integrity and recovery UX | Backup rotation, export/import, corruption detection, restore previews and clear recovery errors. |
| 66 | Performance profiling and simulation budgets | Profile representative long-running worlds; cap event queues, NPC detail, memory, render and tick costs. |
| 67 | Balance and exploit audit | Economy, combat, magic, careers, business and progression undergo seeded exploit and edge-case tests. |
| 68 | Cross-system integration QA | Event propagation, state invariants, money conservation, NPC/world outcomes and save/reload consistency pass. |
| 69 | Content completeness and canon audit | All approved launch content is present; pending canon remains visibly pending; no accidental invented canon is presented as fact. |
| 70 | Feature freeze candidate and regression suite | No known critical/high defects; full test/build/browser suite passes; unresolved issues documented and approved. |

## Phases 71–100 — Localization, final fixes, release and publication

| Phase | Deliverable | Acceptance criteria |
|---:|---|---|
| 71 | Localization architecture | Externalized strings, pluralization, formatting, locale fallback and no hard-coded UI text in new features. |
| 72 | English content and terminology audit | Consistent names, tooltips, units, dates, currencies and lore terminology. |
| 73 | First additional language selection and glossary | Language selected based on approved scope; glossary and translation workflow established. |
| 74 | Localization implementation pass | UI, tutorials, system messages, accessibility labels and player-facing reports translated. |
| 75 | Localization QA | Layout expansion, fonts, truncation, date/number formatting and untranslated strings checked. |
| 76 | Final save migration compatibility pass | Supported legacy versions migrate safely; rollback/backup recovery and invalid saves tested. |
| 77 | Security and trust-boundary audit | Server/client authority, input validation, access controls, secrets and account flows reviewed. |
| 78 | Account provider and backend integration validation | Only trusted configured providers; guest conversion, two starting life slots, slot switching, conflict handling, deletion and recovery tested end-to-end. Supabase integration scaffold and two-slot schema/UI implemented on development branch; external project setup and exact-head/manual verification remain open. |
| 79 | Cloud save synchronization and conflict QA | Versioning, backups, restore, stale writes, multi-device conflict resolution and offline behavior tested. Two starting life slots are part of the account contract; paid extra slots remain deferred. |
| 80 | Privacy, export and deletion review | Minimal data collection, clear export/deletion controls and verified deletion behavior. |
| 81 | Full automated regression on release candidate | Exact release-candidate commit passes all tests and production build. |
| 82 | Browser automation and smoke tests | Critical player flows pass in supported browsers and viewport sizes. |
| 83 | Manual iPhone/mobile playtest | Real-device playtest covers onboarding, time, save, combat, magic, economy and navigation. |
| 84 | Manual desktop playtest | Real desktop playtest covers the same core loops and keyboard/mouse interaction. |
| 85 | Long-session and long-world simulation QA | Multi-session and multi-year simulations remain stable, performant and save-safe. |
| 86 | Economy and progression final calibration | Prices, wages, household viability, business profitability, magic and combat progression meet documented ranges. |
| 87 | Final canon and Creative Director review | Quinn reviews all canon-sensitive content and any unresolved creative decisions. |
| 88 | Defect triage and final fixes | Critical/high defects fixed; medium/low issues documented with explicit disposition. |
| 89 | Release candidate build and artifact validation | Reproducible production artifact, version, migrations and asset manifest validated. |
| 90 | Platform compatibility and PWA review | Install/offline behavior, caching, updates and supported browser/platform behavior verified. |
| 91 | Performance and accessibility release gate | Defined performance budgets and accessibility checklist pass on target devices. |
| 92 | Legal, attribution and third-party asset audit | Licenses, attributions, privacy notices and third-party dependencies reviewed. |
| 93 | Store/site presentation and screenshots | Accurate feature descriptions and current screenshots; no unimplemented feature claims. |
| 94 | Launch documentation and support workflow | Player help, known issues, feedback and incident-response process prepared. |
| 95 | Backup, rollback and deployment rehearsal | Deployment, backup, rollback and recovery procedures rehearsed without touching production unexpectedly. |
| 96 | Closed test / invited playtest | Selected testers complete scripted and exploratory sessions; feedback triaged. |
| 97 | Release approval checkpoint | Quinn explicitly approves the exact candidate, scope, known issues and publication target. |
| 98 | Production publication | Publish only the approved candidate; verify deployed version and core routes. |
| 99 | Post-launch monitoring and hotfix readiness | Monitor crashes, errors, save integrity, performance and feedback; hotfix process ready. |
| 100 | Launch retrospective and next roadmap | Summarize verified outcomes, unresolved issues, player feedback and approved post-launch priorities. |

## Immediate next sprint order

1. **Phase 3 is verified:** Current PR head `a5c2fd2d1f67e8688732fb58159be4dedbb99fcc` passed Actions run `50679996383` (tests and production build).
2. **Critical integrity audit before broader Phase 4 work:** engine-owned action energy and property price/name inputs are now implemented and verified (92/92 tests + build on `ac2122b467ce2f060615f49a93f66064f5cbaa7b`). Remaining audit items: chronicle ID collision risk, save-status/backup behavior, and pending-event recovery edge cases. Do not assume older audit findings are current without reproducing them.
3. **Phase 4:** Harden the existing 30-day market tick into a tested, deterministic, exactly-once scheduled world-economy tick. Current code already advances all regional markets at the 30-day boundary and increments `monthsSimulated`; remaining work is explicit idempotence/boundary tests and agreed shock lifecycle behavior.
4. **Phase 5:** Add household-lite demand so markets represent actual population needs, not only synthetic actor trades.
5. **Phase 6:** Replace generic actor labels with bounded, deterministic actor budgets/preferences and auditable transactions.
6. **Phase 7:** Connect mana goods and mage labor to the existing magic data without inventing unapproved school canon.
7. **Phase 8:** Connect shock causes and effects to regional state, routes, treasury, NPCs and chronicle through the shared event architecture.
8. **Phase 9:** Bring forward player-facing market information and the event bulletin.
9. **Phase 10:** Run multi-year calibration, money-conservation and exploit checks before calling the economy foundation complete.
10. **Phases 11–14:** Build shared regional state, event bus, engine-owned command validation, state separation, persistence/migration/replay and browser test foundations.

## Audit and status discipline

- Claude's audit is evidence about the commit it inspected, not automatically the current truth. Recheck each finding on the active branch before fixing or marking it complete.
- A phase may contain several sub-milestones. Track each separately; do not mark the whole phase verified because one slice passed.
- Status vocabulary: **Planned / In progress / Implemented / Tested / Verified / Released**.
- Record exact commit SHA, workflow run, test count, build result, and manual test evidence.
- Manual iPhone and desktop playtests remain outstanding until performed.
- Keep main unchanged and all changes on the development branch until Quinn explicitly approves merge/deployment.


## Phases 23–25 integration checkpoint — 2026-12-21

- **Phase 23 — Migration and population movement:** implementation is present on the development branch and is included in the exact-head Phase 25 validation chain. It has not been independently marked Verified; retain the integrated test/build evidence below and keep any remaining population-model limitations visible.
- **Phase 24 — Business-to-Ledger integration: Verified.** Commit `16d837dda05bc0d664c2a5910e74e2dbdbc9c261`, Actions run `50758530703`: 153/153 tests, Supabase configuration check, and production build passed. Player and NPC business production, payroll, input purchases, sales, and regional supply/demand are connected.
- **Phase 25 — Business ownership and operations expansion: Verified.** Commit `131ad50eeb75465bbf37e41606f5cfe5a70ee6b5`, Actions run `50760040470`: 166/166 tests, Supabase configuration check, and production build passed. Four business types, three portfolio slots, active-business switching, per-type production/staffing, supplier contracts, profit/loss reporting, and finite buyer-pool settlement are implemented.
- The Phase 25 exact-head suite also includes the integrated G0 regressions for late-event recovery and a 7,200-day NPC simulation/save-growth bound.
- These are development-branch verification results only. Main remains unchanged; no merge, deployment, publication, or manual phone/desktop playtest is claimed.
- **Still not release-ready:** phases 11–16 have documented integration work remaining; phases 17–22 retain the employer/household/relationship limitations in their checkpoint; phases 26–100 remain future roadmap work. Secure server-authoritative cloud saves and manual device testing remain hard release gates.

## Foundation rebuild — 2026-12-23
- Consolidated replacement for phases 27–38 and 41, plus age-zero reincarnation.
- Local branch development/foundation-rebuild. Main not modified. Recovery branch not overwritten.
- Status: IMPLEMENTED locally, awaiting Creative Director review. Not merged, not deployed, not CI-verified.


## Phase 49 note (2026-12-29)
Social standing expansion (obligations, favors, privileges) implemented locally on development/phase-49-social-standing from Phase 48. No rank promotion or unapproved noble features. Phase 50 has not started.

## Phase 48 note (2026-12-26)
Reputation by audience and faction implemented locally. Evidence-based changes, thresholds, monthly decay toward neutral. No achievements or guild rank promotion. Phase 49 not started.



## Phase 50 — Rumor and information propagation (2026-12-30)
- Mainline development branch: `development/phase-50-rumor-mainline-dec30`, based on current main `37c6270bc812819be7c800f9476d32627fa325ec`.
- Added source-event keyed rumor records, approved topic/audience validation, duplicate-source prevention, active/history caps, route-link spread, reliability decay, monthly expiry, and bounded reputation evidence.
- Engine integration seeds rumors from actual dungeon outbreak events, propagates through approved canonical road corridors, and applies reputation evidence to the existing audience model. No money, rewards, rank promotion, achievements, or new canon is created.
- Regression tests cover source deduplication, invalid topics/audience filtering, capacity, route-based spread, reputation application, monthly retry idempotence, and expiry.
- Status: implemented on development branch; exact-head GitHub Actions run 1102 succeeded on `583a2fd17e606a2d121936dacbc330b392ccb9d5` (npm install, tests, Supabase public-key check, production build). PR #59 remains draft/open, not merged or deployed. Code review and manual mobile/desktop playtest remain outstanding.
- Next sequential milestone: Phase 51 kingdom bulletin and chronicle expansion, after Phase 50 exact-head validation/review.
