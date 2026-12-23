import test from "node:test";
import assert from "node:assert/strict";
import { createDungeonRegistry, advanceDungeonMonth, clearDungeon, resolveOutbreak, PRESSURE_MAX, nearbyTravelPenalty } from "./dungeons.js";
import { createLivingLedger } from "./living-ledger.js";
import { freshGame, migrateSave, act, SAVE_VERSION } from "./engine.js";
import { KINGDOMS, allCityIds } from "./world/kingdoms.js";

test("neglected dungeons gain bounded pressure", () => {
  const world = { dungeons: createDungeonRegistry() };
  const ledger = createLivingLedger(1);
  for (let i = 0; i < 20; i++) advanceDungeonMonth(world, ledger);
  for (const dungeon of world.dungeons.dungeons) {
    assert.ok(dungeon.pressure <= PRESSURE_MAX);
    assert.ok(dungeon.pressure > 0);
  }
});

test("clearing reduces pressure and outbreak is once", () => {
  const world = { dungeons: createDungeonRegistry() };
  const ledger = createLivingLedger(1);
  const id = world.dungeons.dungeons[0].id;
  clearDungeon(world, id, 1);
  const afterClear = world.dungeons.dungeons[0].pressure;
  advanceDungeonMonth(world, ledger);
  assert.ok(world.dungeons.dungeons[0].pressure <= afterClear + 8);
  world.dungeons.dungeons[0].pressure = PRESSURE_MAX;
  const first = advanceDungeonMonth(world, ledger);
  const second = advanceDungeonMonth(world, ledger);
  assert.equal(first.events.length, 1);
  assert.equal(second.events.length, 0);
  assert.equal(world.dungeons.dungeons[0].outbreaks.length, 1);
});

test("outbreak records region, severity, and economy shock", () => {
  const world = { dungeons: createDungeonRegistry() };
  const ledger = createLivingLedger(1);
  const dungeon = world.dungeons.dungeons[0];
  dungeon.pressure = PRESSURE_MAX;
  const before = ledger.kingdoms[dungeon.kingdomId].routes.risk;
  const tick = advanceDungeonMonth(world, ledger);
  assert.equal(tick.events[0].kingdomId, dungeon.kingdomId);
  assert.equal(tick.events[0].regionId, dungeon.regionId);
  assert.ok(tick.events[0].severity >= dungeon.tier);
  assert.ok(ledger.kingdoms[dungeon.kingdomId].routes.risk >= before);
  assert.ok(nearbyTravelPenalty(world, dungeon.regionId) > 0);
});

test("outbreak can be resolved and does not duplicate", () => {
  const world = { dungeons: createDungeonRegistry() };
  const ledger = createLivingLedger(1);
  const dungeon = world.dungeons.dungeons[0];
  dungeon.pressure = PRESSURE_MAX;
  advanceDungeonMonth(world, ledger);
  const resolved = resolveOutbreak(world, dungeon.id);
  assert.equal(resolved.ok, true);
  assert.equal(dungeon.outbreak, null);
  assert.equal(dungeon.outbreaks[0].status, "resolved");
  const again = advanceDungeonMonth(world, ledger);
  assert.equal(again.events.length, 0);
});

test("phase 42 does not change kingdom or city counts and preserves saves", () => {
  assert.equal(KINGDOMS.length, 12);
  assert.equal(allCityIds().length, 46);
  const old = freshGame({ seed: 2, kingdomId: "vaeldorn" });
  old.version = 12;
  old.player.age = 22;
  old.player.money = 77;
  delete old.world.dungeons;
  const migrated = migrateSave(old);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.equal(migrated.player.age, 22);
  assert.equal(migrated.player.money, 77);
  assert.equal(migrated.world.dungeons.dungeons.length, 12);
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.money = 20;
  const clear = act(game, { type: "dungeon-clear", id: "vaeldorn-delve" });
  assert.equal(clear.ok, true);
});
