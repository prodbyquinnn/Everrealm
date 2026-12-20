# Everrealm — 100-Phase Development Roadmap

**Status:** approved roadmap structure; phase completion must be evidence-based.  
**Development branch:** `development/100-phase-sprint-1-10`  
**Rule:** This roadmap reorganizes work; it does not erase earlier progress, approved canon, or existing feature standards. Existing implementation must be audited and mapped, not blindly rebuilt.

## Era structure

- **Phases 1–14 — Backend and foundation:** simulation data, persistence, safe migration, deterministic systems, account/backend groundwork, test infrastructure.
- **Phases 15–30 — Main systems:** core RPG loop, player progression, world and kingdom systems, combat/magic, economy, NPCs, relationships, and core UX.
- **Phases 31–45 — System expansion and side features:** deeper spell content, crafting, guilds, dungeon/quest systems, business expansion, lineage and optional story systems.
- **Phases 46–70 — Extreme fixes, UI, optimization, polish, and remaining systems:** performance, responsive UI, accessibility, balance, content integration, save recovery, error handling, player feedback.
- **Phases 71–100 — Localization, final code fixes, release readiness, publication:** translations, final QA, platform checks, launch materials, release candidate, publication, post-launch support.

## Sprint 1 — Phases 1–10: Living Ledger economy foundation

| Phase | Deliverable | Acceptance evidence | Status |
|---|---|---|---|
| 1 | Twelve-kingdom/25-good seeded Living Ledger foundation, regional market data, pricing clamps, bounded monthly movement, local player trade, NPC trade records | Determinism, schema validation, trade spread, price clamp, and month tick tests | Implemented on predecessor branch; CI passed |
| 2 | Treasury stress bands, critically-low reserve flag, recovery exhaustion gate, debasement eligibility assessment, fiscal recovery actions, settlement snapshot | Crisis-state tests, recovery input validation, stress/balance math, debasement gate tests | Verified: 88/88 tests + production build passed on commit `1c8838a` (Actions runs 50673788913 and 50673784649) |
| 3 | Regional shock lifecycle: apply shock, record cause, preserve effects in market state, define safe recovery/reset rules | Each supported shock has scoped effects, bounded history, deterministic replay and invalid-shock tests | Implemented; latest CI pending |
| 4 | NPC market actor profiles and decision constraints, with actor-level budget, preferred goods, and monthly trade limits | Repeatable seeded actors, affordability/stock limits, no infinite budget, audit trail tests | Planned |
| 5 | Mana goods demand/supply and mage labor market link | Mana prices/wages respond to scarcity and rank while capped; trade and balance tests | Planned |
| 6 | Kingdom coin confidence/fineness and foreign exchange foundations | Canonical bronze/silver/gold math, bounded exchange rates/fees, deterministic confidence effects, conversion tests | Planned |
| 7 | Credit and lending simulation | Risk/asset/reputation-based limits, lender liquidity, repayment/default outcomes, exploit and validation tests | Planned |
| 8 | Economic shocks integrated with kingdom treasury, trade routes, regional supply and chronicle explanations | Shock causality and region scoping, seeded replay, warning/chronicle tests | Planned |
| 9 | Player-facing regional market and treasury information UI | Clear prices, trend, scarcity, rumors/warnings, no raw hidden-state dump; mobile/desktop layout review | Planned |
| 10 | Multi-year economy simulation QA and calibration report | Seeded multi-year runs, commoner survival and price/wealth metrics, exploit checks, tests/build pass, known limitations recorded | Planned |

## Completion definitions

- **Planned:** no implementation evidence yet.
- **In progress:** implementation started, acceptance criteria not all met.
- **Implemented:** code and docs exist, but verification is pending.
- **Tested:** targeted automated checks pass.
- **Verified:** all phase acceptance checks pass in CI or equivalent repeatable environment.
- **Released:** approved and merged/published to the intended release target.

A phase can be marked verified only when its tests/build or equivalent acceptance evidence is recorded. A pull request or code commit alone is not proof of verification. Manual mobile/desktop playtests must remain explicitly outstanding until actually performed.

## Sprint checkpoint

- Phase 1 is mapped to the existing Living Ledger implementation and its passing CI on predecessor branch.
- Phase 2 is being implemented on the sprint branch and awaits CI.
- Phases 3–10 remain future work in this sprint until their deliverables and evidence are complete.
- Keep main unchanged until review and explicit approval.
