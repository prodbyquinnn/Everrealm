import test from "node:test";
import assert from "node:assert/strict";
import { exchange, borrow, repay, markDefault, rateFor, ensureCurrency, RATE_MIN, RATE_MAX } from "./currency.js";
import { createLivingLedger } from "./living-ledger.js";
import { freshGame, act, migrateSave, SAVE_VERSION } from "./engine.js";
import { KINGDOMS, allCityIds } from "./world/kingdoms.js";

test("confidence and exchange rates stay bounded and do not mint", () => {
  const world = {};
  ensureCurrency(world);
  world.currency.fineness.vaeldorn = 200;
  world.currency.fineness.dravak = -10;
  const rate = rateFor(world, "vaeldorn", "dravak");
  assert.ok(rate >= RATE_MIN && rate <= RATE_MAX);
  const ledger = createLivingLedger(1);
  const markets = Object.values(ledger.kingdoms);
  const before = markets.reduce((sum, market) => sum + market.treasury.balance, 0);
  const result = exchange(world, ledger, 0, 1, 100);
  assert.equal(result.ok, true);
  const after = Object.values(ledger.kingdoms).reduce((sum, market) => sum + market.treasury.balance, 0);
  assert.equal(after, before);
});

test("exchange fails without liquidity and credit cannot bypass the cap", () => {
  const world = {};
  const ledger = createLivingLedger(1);
  Object.values(ledger.kingdoms)[0].treasury.balance = 10;
  assert.equal(exchange(world, ledger, 0, 1, 50).ok, false);
  Object.values(ledger.kingdoms)[0].treasury.balance = 200;
  const player = freshGame({ seed: 1, kingdomId: "vaeldorn" }).player;
  player.age = 16;
  const first = borrow(player, world, ledger, 0, 80);
  assert.equal(first.ok, true);
  const second = borrow(player, world, ledger, 1, 40);
  assert.equal(second.ok, false);
  assert.ok(player.finance.debt <= 100);
});

test("repayment returns funds and default keeps the debt record", () => {
  const world = {};
  const ledger = createLivingLedger(1);
  const player = freshGame({ seed: 1, kingdomId: "vaeldorn" }).player;
  player.age = 16;
  borrow(player, world, ledger, 0, 20);
  const before = Object.values(ledger.kingdoms)[0].treasury.balance;
  const creditId = player.finance.credits[0].id;
  const paid = repay(player, ledger, creditId, 10);
  assert.equal(paid.ok, true);
  assert.equal(Object.values(ledger.kingdoms)[0].treasury.balance, before + 10);
  const defaulted = markDefault(player, ledger, creditId);
  assert.equal(defaulted.ok, true);
  assert.equal(player.finance.credits[0].status, "defaulted");
  assert.ok(player.finance.credits[0].remaining > 0);
});

test("phase 45 preserves saves and geography", () => {
  const old = freshGame({ seed: 2, kingdomId: "vaeldorn" });
  old.version = 12;
  old.player.age = 21;
  old.player.money = 33;
  old.player.finance.debt = 4;
  const migrated = migrateSave(old);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.equal(migrated.player.age, 21);
  assert.equal(migrated.player.money, 33);
  assert.equal(migrated.player.finance.debt, 4);
  assert.equal(KINGDOMS.length, 12);
  assert.equal(allCityIds().length, 46);
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  const borrowed = act(game, { type: "borrow", index: 0, amount: 10 });
  assert.equal(borrowed.ok, true);
});
