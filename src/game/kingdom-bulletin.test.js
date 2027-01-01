import { test } from "node:test";
import assert from "node:assert/strict";
import { createBulletinState, ensureBulletinState, generateKingdomBulletin, applyMonthlyBulletin, BULLETIN_MAX_ENTRIES } from "./kingdom-bulletin.js";

test("create and ensure bulletin state", () => {
  const fresh = createBulletinState();
  assert.equal(fresh.version, 1);
  assert.deepEqual(fresh.current, []);
  const world = {};
  const ensured = ensureBulletinState(world);
  assert.equal(world.bulletin.version, 1);
  assert.equal(ensured, world.bulletin);
});

test("generate bulletin from verified events with traceable IDs", () => {
  const world = {
    livingLedger: {
      chronicle: [
        { id: "shock-harvest-001", text: "Harvest surplus in Vaeldorn increased food supply.", kind: "shock", date: "Month 3" },
        { id: "trade-route-closed", text: "Northern corridor risk rose after disruption.", kind: "logistics" }
      ]
    },
    chronicle: [
      { id: "log-42-1", text: "Player studied at the academy.", kind: "activity" },
      { id: "shock-harvest-001", text: "Duplicate should be ignored." }
    ]
  };
  const result = generateKingdomBulletin(world, { month: 5, kingdomId: "vaeldorn" });
  assert.equal(result.ok, true);
  assert.equal(result.count, 3);
  assert.equal(result.entries[0].sourceEventId, "shock-harvest-001");
  assert.equal(result.entries[0].verified, true);
  assert.equal(result.entries.every(e => e.sourceEventId && e.summary), true);
  assert.equal(result.bulletin.lastGeneratedMonth, 5);
});

test("bulletin respects capacity and archives previous", () => {
  const world = { livingLedger: { chronicle: [] }, chronicle: [] };
  for (let i = 0; i < BULLETIN_MAX_ENTRIES + 5; i++) {
    world.livingLedger.chronicle.push({ id: `event-${i}`, text: `Event number ${i}` });
  }
  const first = generateKingdomBulletin(world, { month: 1 });
  world.bulletin = first.bulletin;
  const second = generateKingdomBulletin(world, { month: 2 });
  assert.equal(second.count, BULLETIN_MAX_ENTRIES);
  assert.ok(second.bulletin.history.length > 0);
  assert.equal(second.bulletin.history[0].archivedMonth, 1);
});

test("monthly application mutates world bulletin", () => {
  const world = { livingLedger: { chronicle: [{ id: "gov-tax-01", text: "Treasury collected bounded tax." }] } };
  const result = applyMonthlyBulletin(world, { month: 10 });
  assert.equal(world.bulletin.current.length, 1);
  assert.equal(world.bulletin.current[0].id, "gov-tax-01");
  assert.equal(result.count, 1);
});

test("empty sources produce empty bulletin without error", () => {
  const world = {};
  const result = generateKingdomBulletin(world, { month: 0 });
  assert.equal(result.count, 0);
  assert.deepEqual(result.bulletin.current, []);
  assert.equal(result.ok, true);
});
