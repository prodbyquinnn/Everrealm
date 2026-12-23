## Phase 46 — Regional trade routes and logistics (2026-12-23)
- Branch: development/phase-46-trade-routes
- Added src/game/trade-routes.js: canonical corridors for ledger kingdom ids, capacity/risk/disruption, shipGoods with conservation and bounded risk loss, simulateTradeLogistics monthly pass, ensureTradeRoutes/applyMonthlyLogistics compatibility.
- Expanded market routes state from {risk, active} to include corridors and logistics history via ensureRoutesState (backward compatible).
- Wired into living-ledger simulateMarketMonth recovery; engine monthly tick runs logistics after kingdom market months.
- Tests: 256/256 (9 new). Build: succeeded.
- Preserved: age-zero reincarnation, monthly progression, 12 kingdoms / 46 cities, no unapproved names on pending kingdoms, no AI rewards/money mint.
- Not merged. Not deployed. Phase 47 (taxes/treasury services) not started.

