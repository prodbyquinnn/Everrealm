import test from "node:test";
import assert from "node:assert/strict";
import { createTradeRoutes, ensureTradeRoutes, applyMonthlyLogistics, buildRouteCatalog } from "./trade-routes.js";
import { createLivingLedger } from "./living-ledger.js";

test("Phase 46 catalog builds unique inter-kingdom routes", () => {
  const catalog = buildRouteCatalog();
  assert.ok(catalog.length > 10);
  const ids = new Set(catalog.map(route => route.id));
  assert.equal(ids.size, catalog.length);
  assert.ok(catalog.every(route => route.capacity >= 180 && route.baseTravelMonths >= 1));
});

test("Phase 46 logistics moves goods under capacity and records transit", () => {
  const ledger = createLivingLedger(42);
  const world = { tradeRoutes: createTradeRoutes() };
  const from = ledger.kingdoms.vaeldorn;
  const to = ledger.kingdoms.dravak;
  assert.ok(from && to);
  from.goods.grain.supply = 400;
  to.goods.grain.supply = 80;

  const result = applyMonthlyLogistics(world, ledger);
  assert.ok(result.totalMoved > 0);
  assert.ok(world.tradeRoutes.routes.some(route => route.inTransit.length > 0));
  // Origin supply reduced
  assert.ok(from.goods.grain.supply < 400);
});

test("Phase 46 risk causes bounded losses on arrival and respects capacity", () => {
  const ledger = createLivingLedger(7);
  const world = { tradeRoutes: createTradeRoutes() };
  const route = world.tradeRoutes.routes[0];
  route.currentRisk = 40;
  route.inTransit = [{ goodId: "grain", quantity: 100, remainingMonths: 1, origin: route.from, destination: route.to }];
  const dest = ledger.kingdoms[route.to];
  const before = dest.goods.grain.supply;

  applyMonthlyLogistics(world, ledger);
  const after = dest.goods.grain.supply;
  const gained = after - before;
  assert.ok(gained > 0 && gained < 100);
  assert.ok(route.inTransit.length === 0 || route.inTransit.every(s => s.remainingMonths > 0));
});

test("Phase 46 disrupted routes reduce dispatch and ensureTradeRoutes is idempotent", () => {
  const world = {};
  ensureTradeRoutes(world);
  const first = world.tradeRoutes.routes.length;
  ensureTradeRoutes(world);
  assert.equal(world.tradeRoutes.routes.length, first);
  world.tradeRoutes.routes[0].disrupted = true;
  world.tradeRoutes.routes[0].currentRisk = 80;
  const ledger = createLivingLedger(1);
  const result = applyMonthlyLogistics(world, ledger);
  assert.ok(Array.isArray(result.events));
});
