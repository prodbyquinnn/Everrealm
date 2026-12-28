import { test } from "node:test";
import assert from "node:assert/strict";
import { createLivingLedger } from "./living-ledger.js";
import { simulateTradeLogistics, effectiveRouteCapacity, getTradeRoutes } from "./trade-routes.js";

test("trade routes are defined and deterministic", () => {
  const routes = getTradeRoutes();
  assert.ok(routes.length >= 10, "at least 10 routes covering kingdoms");
  assert.ok(routes.every(r => r.capacity > 0 && r.baseRisk >= 0 && r.baseRisk <= 100));
  const ids = new Set(routes.map(r => r.id));
  assert.equal(ids.size, routes.length, "unique route ids");
});

test("effective capacity respects risk and active flag", () => {
  const route = getTradeRoutes()[0];
  const open = { routes: { risk: 0, active: true } };
  const risky = { routes: { risk: 80, active: true } };
  const closed = { routes: { risk: 10, active: false } };
  assert.ok(effectiveRouteCapacity(route, open, open) > 0);
  assert.ok(effectiveRouteCapacity(route, risky, open) < effectiveRouteCapacity(route, open, open));
  assert.equal(effectiveRouteCapacity(route, closed, open), 0);
});

test("simulateTradeLogistics conserves total goods and records flows", () => {
  const ledger = createLivingLedger(42);
  // Force a price differential on grain between vaeldorn and dravak
  ledger.kingdoms.vaeldorn.goods.grain.price = 20;
  ledger.kingdoms.dravak.goods.grain.price = 8;
  ledger.kingdoms.vaeldorn.goods.grain.supply = 500;
  ledger.kingdoms.dravak.goods.grain.supply = 100;

  const before = Object.values(ledger.kingdoms).reduce((sum, m) => sum + m.goods.grain.supply, 0);
  const result = simulateTradeLogistics(ledger);
  const after = Object.values(result.ledger.kingdoms).reduce((sum, m) => sum + m.goods.grain.supply, 0);

  assert.equal(after, before, "total grain supply conserved");
  assert.ok(result.flows.length > 0, "flows recorded when price differential exists");
  assert.ok(result.ledger.logistics.totalVolume > 0);
  assert.ok(result.ledger.logistics.lastFlows.length > 0);
});

test("no flows when prices are equal and routes closed", () => {
  const ledger = createLivingLedger(7);
  for (const market of Object.values(ledger.kingdoms)) {
    market.routes.active = false;
    for (const row of Object.values(market.goods)) row.price = 10;
  }
  const result = simulateTradeLogistics(ledger);
  assert.equal(result.flows.length, 0);
});
