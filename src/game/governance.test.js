import test from "node:test";
import assert from "node:assert/strict";
import { applyMonthlyGovernance, createGovernance } from "./governance.js";
import { createLivingLedger } from "./living-ledger.js";
import { createDungeonRegistry } from "./dungeons.js";
import { freshGame, migrateSave, SAVE_VERSION } from "./engine.js";
import { KINGDOMS, allCityIds } from "./world/kingdoms.js";

test("every kingdom receives one bounded monthly decision", () => {
  const world = { dungeons: createDungeonRegistry(), governance: createGovernance() };
  const ledger = createLivingLedger(1);
  const before = Object.fromEntries(Object.values(ledger.kingdoms).map(market => [market.kingdomId, market.treasury.balance]));
  const tick = applyMonthlyGovernance(world, ledger);
  assert.equal(tick.events.length, 12);
  for (const event of tick.events) {
    const market = Object.values(ledger.kingdoms)[KINGDOMS.findIndex(kingdom => kingdom.id === event.kingdomId)];
    assert.ok(["hold", "public-works", "route-relief"].includes(event.decision));
    assert.ok(market.treasury.balance >= 0);
    assert.ok(market.treasury.balance <= before[market.kingdomId]);
  }
});

test("insufficient funds hold and public works reduce pressure", () => {
  const world = { dungeons: createDungeonRegistry(), governance: createGovernance() };
  const ledger = createLivingLedger(1);
  for (const market of Object.values(ledger.kingdoms)) market.treasury.balance = 0;
  const tick = applyMonthlyGovernance(world, ledger);
  assert.ok(tick.events.every(event => event.decision === "hold" && event.spent === 0));
  for (const market of Object.values(ledger.kingdoms)) market.treasury.balance = 100;
  world.dungeons.dungeons.forEach(dungeon => { dungeon.pressure = 20; });
  applyMonthlyGovernance(world, ledger);
  const works = Object.values(world.governance.kingdoms).some(record => record.publicWorks > 0);
  assert.equal(works, true);
});

test("diplomacy stays bounded and saves preserve player data", () => {
  const world = { dungeons: createDungeonRegistry(), governance: createGovernance() };
  const ledger = createLivingLedger(1);
  for (let i = 0; i < 10; i++) applyMonthlyGovernance(world, ledger);
  for (const record of Object.values(world.governance.kingdoms)) {
    for (const value of Object.values(record.diplomacy)) assert.ok(value >= -5 && value <= 5);
  }
  const old = freshGame({ seed: 2, kingdomId: "vaeldorn" });
  old.version = 12;
  old.player.age = 19;
  old.player.money = 11;
  delete old.world.governance;
  const migrated = migrateSave(old);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.equal(migrated.player.age, 19);
  assert.equal(migrated.player.money, 11);
  assert.equal(Object.keys(migrated.world.governance.kingdoms).length, 12);
  assert.equal(KINGDOMS.length, 12);
  assert.equal(allCityIds().length, 46);
});
