import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCanonicalCorridors,
  CANONICAL_CORRIDORS,
  createRoutesState,
  ensureRoutesState,
  effectiveCapacity,
  disruptCorridor,
  recoverCorridor,
  shipGoods,
  simulateTradeLogistics,
  validateTradeRoutesCanon,
  ROUTE_CAPACITY_MAX,
  DISRUPTION_THRESHOLD,
  LEDGER_KINGDOM_IDS,
} from "./trade-routes.js";
import { createLivingLedger, simulateMarketMonth } from "./living-ledger.js";
import { KINGDOMS } from "./world/kingdoms.js";

test("canonical corridors match neighbor and sea graph without forbidden borders", () => {
  assert.equal(validateTradeRoutesCanon(), true);
  assert.ok(CANONICAL_CORRIDORS.length >= 10);
  assert.equal(buildCanonicalCorridors().length, CANONICAL_CORRIDORS.length);
  const ids = new Set(CANONICAL_CORRIDORS.map((c) => c.id));
  assert.equal(ids.size, CANONICAL_CORRIDORS.length);
  for (const c of CANONICAL_CORRIDORS) {
    assert.ok(c.baseCapacity >= 1 && c.baseCapacity <= ROUTE_CAPACITY_MAX);
    assert.ok(c.baseRisk >= 0 && c.baseRisk <= 100);
  }
});

test("routes state expands legacy risk/active without inventing kingdoms", () => {
  const legacy = { risk: 12, active: true };
  const expanded = ensureRoutesState(legacy);
  assert.equal(expanded.risk, 12);
  assert.equal(expanded.active, true);
  assert.ok(Object.keys(expanded.corridors).length >= 10);
  assert.equal(expanded.logistics.version, 1);
  const fresh = createRoutesState();
  assert.ok(Object.keys(fresh.corridors).length === Object.keys(expanded.corridors).length);
});

test("effective capacity drops under risk and is zero when disrupted", () => {
  const routes = createRoutesState();
  const id = Object.keys(routes.corridors)[0];
  const base = routes.corridors[id];
  assert.ok(effectiveCapacity(base) > 0);
  const hard = disruptCorridor(base, 80);
  assert.equal(hard.active, false);
  assert.equal(effectiveCapacity(hard), 0);
  const soft = disruptCorridor(base, 10);
  assert.ok(effectiveCapacity(soft) < effectiveCapacity(base));
});

test("corridor recovery lowers risk when disruption window ends", () => {
  const routes = createRoutesState();
  const id = Object.keys(routes.corridors)[0];
  let state = disruptCorridor(routes.corridors[id], 30, 5);
  assert.ok(state.risk > routes.corridors[id].risk);
  state = recoverCorridor(state, 4);
  assert.equal(state.disruptedUntilMonth, 5);
  state = recoverCorridor(state, 5);
  assert.equal(state.disruptedUntilMonth, null);
  assert.ok(state.risk < 30 + 30);
});

test("shipGoods conserves supply except bounded risk loss and respects capacity", () => {
  const ledger = createLivingLedger(42);
  const vael = structuredClone(ledger.kingdoms.vaeldorn);
  const drav = structuredClone(ledger.kingdoms.dravak);
  vael.goods.grain.supply = 200;
  drav.goods.grain.supply = 10;
  const corridor = createRoutesState().corridors[Object.keys(createRoutesState().corridors)[0]];
  const testCorridor = {
    ...corridor,
    fromKingdom: "vaeldorn",
    toKingdom: "dravak",
    capacity: 20,
    usedCapacity: 0,
    risk: 0,
    active: true,
  };
  const before = vael.goods.grain.supply + drav.goods.grain.supply;
  const result = shipGoods(vael, drav, testCorridor, "grain", 8);
  assert.equal(result.ok, true);
  assert.ok(result.shipped >= 1);
  const after =
    result.fromMarket.goods.grain.supply + result.toMarket.goods.grain.supply + result.lost;
  assert.equal(after, before);
  testCorridor.usedCapacity = testCorridor.capacity;
  const blocked = shipGoods(result.fromMarket, result.toMarket, testCorridor, "grain", 4);
  assert.equal(blocked.ok, false);
});

test("high-risk shipment can lose units but never mints supply", () => {
  const ledger = createLivingLedger(7);
  const from = structuredClone(ledger.kingdoms.vaeldorn);
  const to = structuredClone(ledger.kingdoms.noxhaven);
  from.goods.tea.supply = 100;
  to.goods.tea.supply = 5;
  const corridor = {
    id: "test-sea",
    fromKingdom: "vaeldorn",
    toKingdom: "noxhaven",
    mode: "sea",
    capacity: 40,
    usedCapacity: 0,
    minutes: 300,
    risk: 80,
    active: true,
    disruptedUntilMonth: null,
    lastShipments: [],
  };
  assert.equal(effectiveCapacity(corridor), 0);
  corridor.risk = 55;
  corridor.active = true;
  const before = from.goods.tea.supply + to.goods.tea.supply;
  const result = shipGoods(from, to, corridor, "tea", 10);
  assert.equal(result.ok, true);
  assert.ok(result.lost >= 0);
  const after =
    result.fromMarket.goods.tea.supply + result.toMarket.goods.tea.supply + result.lost;
  assert.equal(after, before);
});

test("simulateTradeLogistics moves goods across kingdoms deterministically", () => {
  const ledger = createLivingLedger(99);
  for (const id of Object.keys(ledger.kingdoms)) {
    ledger.kingdoms[id].goods.grain.supply = 20;
  }
  ledger.kingdoms.vaeldorn.goods.grain.supply = 180;
  ledger.kingdoms["kingdom-04"].goods.grain.supply = 8;
  const beforeTotal = Object.values(ledger.kingdoms).reduce(
    (sum, m) => sum + m.goods.grain.supply,
    0
  );
  const first = simulateTradeLogistics(ledger, 1);
  const second = simulateTradeLogistics(ledger, 1);
  assert.equal(first.totalShipped, second.totalShipped);
  assert.deepEqual(
    first.shipments.map((s) => [s.corridorId, s.goodId, s.shipped]),
    second.shipments.map((s) => [s.corridorId, s.goodId, s.shipped])
  );
  const afterTotal = Object.values(first.ledger.kingdoms).reduce(
    (sum, m) => sum + m.goods.grain.supply,
    0
  );
  assert.ok(afterTotal <= beforeTotal + 0.0001);
  assert.ok(first.totalLost >= 0);
  if (first.totalShipped > 0) {
    assert.ok(first.ledger.kingdoms.vaeldorn.goods.grain.supply <= 180);
  }
  assert.equal(LEDGER_KINGDOM_IDS.length, 12);
});

test("monthly market simulation still runs with expanded routes state", () => {
  const ledger = createLivingLedger(3);
  const market = ledger.kingdoms.vaeldorn;
  market.routes = createRoutesState();
  const next = simulateMarketMonth(market);
  assert.ok(next.month === market.month + 1);
  assert.ok(next.routes);
  assert.ok(Number.isFinite(next.routes.risk));
});

test("twelve kingdoms and forty-six cities remain intact", () => {
  assert.equal(KINGDOMS.length, 12);
  const cities = KINGDOMS.flatMap((k) => k.cityIds);
  assert.equal(cities.length, 46);
  assert.equal(new Set(cities).size, 46);
});
