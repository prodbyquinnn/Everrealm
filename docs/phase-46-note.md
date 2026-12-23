## Phase 46 — Regional trade routes and logistics expansion (2026-12-23)
Implemented locally on development/phase-46.
- New module `src/game/trade-logistics.js`: corridors with capacity, travelMonths, risk, disruptions, in-transit shipments.
- Monthly process moves surplus goods toward deficits, applies risk-based losses, advances shipments.
- Merchant caravan summary and disruption expiry.
- Tests in `trade-logistics.test.js`.
- Builds on existing Living Ledger `routes.risk` / `routes.active` and regional shocks.
- Not merged to main. Not CI-verified. Not playtested. Diplomacy remains deferred.
