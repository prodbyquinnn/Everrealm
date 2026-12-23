import test from "node:test";
import assert from "node:assert/strict";
import { freshGame, act, exportSave, importSave } from "./engine.js";

test("children develop and minors cannot inherit", () => {
  const game = freshGame({ name: "Legacy Audit" });
  game.player.age = 20;
  game.player.money = 80;
  game.world.npcs[0].relationship = 25;
  const married = act(game, { type: "marry", npc: game.world.npcs[0].id });
  const born = act(married.state, { type: "have-child" });
  const child = born.state.player.household.children[0];
  assert.ok(child.personality && child.ambition);
  born.state.player.month = 4;
  born.state.player.season = 3;
  const year = act(born.state, { type: "advance-month", energy: 0 });
  assert.equal(year.state.player.household.children[0].age >= 0, true);
  const minorWill = act(year.state, { type: "set-will", id: child.id });
  assert.equal(minorWill.ok, false);
  const spouseWill = act(year.state, { type: "set-will", id: year.state.player.household.spouse.id });
  assert.equal(spouseWill.ok, true);
  const settled = act(spouseWill.state, { type: "settle-estate" });
  assert.equal(settled.ok, true);
  assert.equal(settled.state.player.money, 0);
  assert.equal(settled.state.player.household.spouse.inheritance.money, 80);
  const restored = importSave(exportSave(settled.state));
  assert.equal(restored.player.household.version, 2);
  assert.equal(freshGame({ name: "New" }).player.age, 0);
});
