
## 2026-12-23 — UI screens
Added dedicated profile, world map, dungeon, inventory, and journal screens on the design-system foundation. Missing systems are labeled, not faked.

## 2026-12-23 — UI overhaul
Premium dark fantasy shell: charcoal, violet, gold, serif headings, portrait banner, reduced-motion support. Gameplay systems unchanged. Not merged.

## 2026-12-23 — Phase 45 currency
Confidence, bounded exchange, and credit on existing treasuries. No new currency. Diplomacy gameplay remains deferred.

## 2026-12-23 — Phase 44 governance
Each kingdom receives one monthly decision. Spending uses existing treasury funds. No new titles or cities.

## 2026-12-23 — Phase 43 guilds
Guild ranks, one membership, contracts, expeditions, and treasury-funded rewards on the existing organizations.

## 2026-12-23 — Phase 42 dungeon pressure
Neglected dungeons gain bounded pressure. Clearing reduces it. Outbreaks are recorded once, affect routes and markets, and can be resolved.

## 2026-12-23 — Foundation correction III
Integrated NPC weekly legal movement, incapacitation recovery without permanent death, licensed river stretch, spell learning UI, and optional childhood month.

## 2026-12-23 — Foundation correction II
Fixed void double self-damage and unknown NPC teleport. Added childhood UI, magic casting UI, functional conditions, livelihood branches, NPC graph steps, and river groundwork.
# Everrealm Development Log

## 2026-12-23 — Foundation correction milestone
**Branch:** development/foundation-rebuild
**Base:** f5e813e4cc79df65151d6ec0da95a3952b5b1b4e

Corrected the incomplete systems from the independent audit without changing world canon or approved economy formula.
- Mana regeneration now runs once per day on the daily tick and cannot be repeated for free.
- Efficiency reduces actual casting cost.
- All 12 schools have distinct mechanical effect kinds across the 84 spells.
- Childhood decisions have lasting skill and trait consequences. Existing ages are preserved.
- Combat sparring and dangerous encounters now produce different lasting consequences. No free rewards.
- Vael River course is recorded and validated. Noxhaven is not on the main channel.
- Unknown NPC locations fall back safely. Known restricted routes stay on the graph.
- Livelihood monthly outcomes require actual activity.
- Added correction tests, including versions 10 and 12.

**Verification:** 208/208 tests passed. Production build succeeded. Not merged. Not deployed.

## 2026-12-19 — Full 15-phase integration pass
**Objective:** Move the fresh GitHub Everrealm from connected feature demo to a sturdier playable pre-alpha, without touching the old Base44 project.

### Implemented
- Reworked engine calendar and progression: 30-day months, 3-month seasons, yearly player/NPC aging, weekly NPC wealth/skill changes, and periodic NPC location updates.
- Course system now charges tuition at enrollment and requires three dedicated study sessions before credentials and skill rewards.
- Job progression tracks daily pay, experience, performance, and monthly reputation review.
- Starter business has daily prototype income and monthly bookkeeping.
- Added stronger player/world/save validation: character, wallet, stats, needs, skills, course records, employment, NPCs, organizations, market, events, and counters.
- Added schema v2 saves, v1 migration, last-known-good browser backup, JSON export/import, and import validation.
- Added installable PWA manifest and lightweight service worker shell/asset caching.
- Expanded content to eight locations, eight courses, eight jobs, eight spells, eight NPCs, and eight choice events.
- Event UI now renders titles, descriptions, and options from the content catalog instead of a hardcoded four-event list.
- Expanded engine regression coverage to 19 test cases.
- Updated architecture notes, phase ledger, and README.

### Verification
- GitHub Actions run #16: Node 22 npm install, 13 engine tests, and production build all passed.
- GitHub Actions run #21: PWA manifest/service-worker changes passed npm install, tests, and production build.
- Run #28 is queued for the newest catalog and stricter validation changes at the time of this log.
- No desktop/mobile browser playtest has been performed in this chat; no live deployment or hosted backend is claimed.

### Remaining high-priority work
- Confirm latest CI run #28.
- Run browser playtests on mobile and desktop, including offline restart, import/export, event handling, course enrollment, jobs, travel, and time advance.
- Improve simulation architecture into separated calendar, economy, NPC, social, education, career, magic, and event modules as the codebase grows.
- Deepen NPC schedules/memory, business staffing/market demand, property upkeep, career advancement, school terms, world event chains, and player life-path balance.
- Add IndexedDB save storage with versioned recovery and cross-tab conflict detection; current localStorage approach is modest and browser-local.
- Add accessibility/performance audit, dependency review, deployment configuration, privacy/age-rating documentation, and release checklist before public launch.

**Verdict:** All 15 roadmap phases have a connected pre-alpha implementation. This is not yet a fully balanced, browser-playtested, release-certified simulation.

## 2026-12-19 — Vaeldorn playable region and save migration
- Replaced the generic Asterfall starter catalog with Vaeldorn and seven original compatible local areas.
- Added local courses, employers, supporting NPCs, organizations, and choice events.
- New characters now begin in Vaeldorn.
- Added save schema v3 migration so v1/v2 players keep their character progress and chronicle while their old placeholder world is safely replaced with the new setting.
- Added regression coverage for Vaeldorn travel, lore metadata, and v2 migration.
- GitHub Actions validation has been triggered; awaiting results.


## 2026-12-20 — Living Ledger Phase 1: regional market foundation
- Created a separate development branch, `development/living-ledger-phase-1`, to keep main unchanged during this feature pass.
- Added 12 regional market states, preserving the three named canon anchors and leaving other kingdom names pending Creative Director approval.
- Added 25 market goods in five categories, demand/supply price calculations, bounded price movement, trade spread/depth, deterministic monthly drift, treasury stress, and seeded economic shock primitives.
- Added treasury eligibility rules so debasement cannot happen from stress alone; it also requires a critically low treasury and exhausted recovery options.
- Integrated ledger into fresh saves and schema v11 migration. Each 30-day game month advances regional markets while the existing fixed starter shop remains available.
- Added Economy UI overview and a Vaeldorn price catalog. New system is clearly labeled as a foundation; NPC trading, player inventory trade, credit, and market-event UI are not claimed complete.
- Added focused unit/integration tests. GitHub Actions verification is pending; no local build or browser playtest is claimed.


## 2026-12-20 — Living Ledger Phase 1 follow-through
- Connected the Vaeldorn regional market to the player's wallet and item inventory with buy/sell actions.
- Added a persistent inventory field with validation and legacy-save defaults.
- Added 12 deterministic NPC market orders per regional monthly tick across six actor classes, so regional supply/demand is shaped by simulated local participants rather than price drift alone.
- Expanded integration coverage for player trade accounting, inventory ownership, invalid order rejection, and deterministic NPC market ticks.
- CI is pending; the current branch remains a draft PR and must not merge until tests and production build both pass.


## 2026-12-21 — Phases 24–25 business systems

- Connected player and NPC businesses to the regional Living Ledger, including production inputs, finished goods, staffing/payroll, market-priced sales, and supply/demand effects.
- Expanded player ownership to four business types and a three-venture portfolio with active-business switching.
- Added monthly supplier contracts with price caps, delivery scheduling, missed-delivery records, and cancellation.
- Routed player-business sales and paid operating costs through finite regional buyer funds, with idempotent settlement and cash-conservation tests.
- Added legacy-save compatibility and strict contract validation.
- Phase 24 exact-head CI passed: 153 tests, Supabase configuration check, and production build (run 50758530703).
- Phase 25 exact-head CI passed: 166 tests, Supabase configuration check, and production build (run 50760040470).
- The Phase 25 integrated suite includes G0 late-event recovery and 7,200-day NPC/save-growth regression coverage.
- Changes remain on draft development PRs. Main was not merged, production was not deployed, and manual iPhone/desktop playtesting remains outstanding.

## Foundation rebuild — 2026-12-23

IMPLEMENTED locally on development/foundation-rebuild (not merged, not deployed, not CI-verified):
- Flexible livelihood paths.
- 12 magic schools, 84 spells, F–SS ranks, mana, examinations, research, spell creation, practical magic, combat casting.
- NPC combat decisions that do not grant progression.
- Living Ledger preserved; focus-ink and school-essence added (27 goods). Price formula unchanged.
- 12 kingdoms, 46 cities, Fort Kizuana estate, Stonewake vs Stonewake Crossing.
- Travel graph used by the engine. Licensed Highreach passes. No Ashenmere-Vaeldorn edge. Noxhaven-Marrowfen is sea only.
- Age-zero reincarnation for new lives: generated names, family, childhood stages. Existing saves keep their age and location.
- SAVE_VERSION 13. Unknown legacy locations are preserved and flagged.

PARTIALLY IMPLEMENTED:
- Childhood is staged and advances yearly; it is not yet a full childhood decision UI.
- Political advancement is a livelihood path, not a full political system.
- Server-authoritative cloud enforcement is unchanged from main.

PLANNED / not claimed:
- UI overhaul.
- Manual playtest.
- Merge and deployment.


## 2026-12-27 — UI audit pass started
- Confirmed main was still at the December 23 deployment while the latest approved game-system work was on feature branches.
- Started `fix/ui-overhaul-dec27` from the Phase 48 verified head to preserve the newer simulation work.
- Corrected the overview stat-grid class mismatch and added responsive/touch-target styling. Automated validation and live verification remain pending.


## 2026-12-30 — Phase 50 rumor propagation mainline integration
- Branch: `development/phase-50-rumor-mainline-dec30`; base main `37c6270bc812819be7c800f9476d32627fa325ec`.
- Added `src/game/rumor-propagation.js` and `src/game/rumor-propagation.test.js`.
- Rumors require stable source event IDs; duplicate seeds are rejected, topic/audience data is validated, active rumors are capped without evicting evidence, and history is bounded.
- Monthly spread uses explicit canonical road corridors, bounded known-kingdom reach, reliability/strength decay, and expiry. Reputation evidence only reaches approved audience IDs.
- Engine seeds local-unrest rumors from actual dungeon outbreak events, stores rumor state on the player save, propagates at the monthly tick, and applies evidence to the existing audience reputation model. No money/rewards or canon facts are generated.
- Tests added for source deduplication, invalid topics/audience filtering, capacity, route spread, reputation effect, same-month retry idempotence, and expiry.
- Status: implementation committed to development branch; exact-head CI pending at handoff. No merge/deployment. Manual browser testing and live cloud-save verification remain outstanding.
- Next sequential milestone: Phase 51 kingdom bulletin/chronicle expansion, after Phase 50 verification and review.


## 2027-01-01 — Phase 50 exact-head verification follow-up
- PR: https://github.com/prodbyquinnn/Everrealm/pull/59
- Head: `583a2fd17e606a2d121936dacbc330b392ccb9d5`.
- GitHub Actions run 1102 completed successfully: npm install, full regression tests, Supabase public-key configuration check, and production build.
- Phase 50 status: implemented and automated-CI verified on the development branch. PR remains draft/open; no merge or deployment. Code review and manual phone/desktop playtesting remain outstanding.
- Next sequential milestone: Phase 51 kingdom bulletin and chronicle expansion, after Phase 50 review. Preserve traceable source-event IDs and do not fabricate event outcomes.
