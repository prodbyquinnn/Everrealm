import test from "node:test";
import assert from "node:assert/strict";
import { simulateNpcDay, planNpcStep } from "./npc-simulation.js";
import { freshGame, act, exportSave, importSave } from "./engine.js";
import { createMagicState } from "./magic.js";
import { learnSpell, canLearn, SPELL_CATALOG } from "./spells.js";
import { resolveSchoolEffect } from "./spell-effects.js";
import { canTravel } from "./world/travel-graph.js";

test("daily simulation moves a local NPC only on a legal route", () => {
  const npc = { id: "walker", location: "vaeldorn", locationId: "vaeldorn", job: "Clerk", wealth: 20, relationship: 1, memories: [], routineSeed: 2, simulationTier: 1 };
  const result = simulateNpcDay([npc], 7, "vaeldorn", () => ({ afternoon: "Travel" }), [{ id: "vaeldorn", name: "Vaeldorn" }]);
  const moved = result.npcs[0];
  assert.notEqual(moved.location, "Unknown Place");
  assert.equal(moved.id, "walker");
  if (moved.location !== "vaeldorn") {
    assert.equal(canTravel("vaeldorn", moved.location, []).ok, true);
    assert.ok(result.outcomes.some(item => item.type === "legal-move"));
  }
});

test("unknown NPC location stays unresolved during daily simulation", () => {
  const npc = { id: "lost", location: "Losthold", job: "Clerk", wealth: 5, memories: [], routineSeed: 1 };
  const result = simulateNpcDay([npc], 7, "vaeldorn", () => ({ afternoon: "Rest" }), [{ id: "vaeldorn", name: "Vaeldorn" }]);
  assert.equal(result.npcs[0].location, "Losthold");
  assert.equal(result.npcs[0].locationInvalid, true);
});

test("player incapacitation recovers without deleting the save", () => {
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.health = 1;
  game.player.money = 40;
  game.player.magicState = createMagicState();
  learnSpell(game.player.magicState, "nick");
  const result = act(game, { type: "cast", id: "nick" });
  assert.equal(result.ok, true);
  assert.ok(result.state.player.health > 0);
  assert.equal(result.state.player.money, 40);
  assert.ok(result.state.player.conditions.some(item => item.id === "incapacitated"));
});

test("river travel uses the travel action and keeps noxhaven off the river", () => {
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.money = 50;
  game.player.location = "Vaeldorn";
  game.player.locationId = "vaeldorn";
  const trip = act(game, { type: "travel", id: "riverfen" });
  assert.equal(trip.ok, true);
  assert.equal(trip.state.player.locationId, "riverfen");
  const blocked = act(trip.state, { type: "travel", id: "stillwater" });
  assert.equal(blocked.ok, false);
  const licensed = act({ ...trip.state, player: { ...trip.state.player, licenses: ["river-pass"] } }, { type: "travel", id: "stillwater" });
  assert.equal(licensed.ok, true);
});

test("invalid spell learning is rejected and valid learning is once", () => {
  const magic = createMagicState();
  assert.equal(canLearn(magic, SPELL_CATALOG.find(spell => spell.minRank === "S")).ok, false);
  const game = freshGame({ seed: 3, kingdomId: "vaeldorn" });
  game.player.age = 16;
  const learned = act(game, { type: "learn-spell", id: "ember-spark" });
  assert.equal(learned.ok, true);
  const again = act(learned.state, { type: "learn-spell", id: "ember-spark" });
  assert.equal(again.ok, false);
});

test("childhood month is optional, once per month, and survives save", () => {
  const game = freshGame({ seed: 5, kingdomId: "vaeldorn" });
  game.player.age = 8;
  const first = act(game, { type: "childhood-month" });
  assert.equal(first.ok, true);
  const second = act(first.state, { type: "childhood-month" });
  assert.equal(second.ok, false);
  const restored = importSave(exportSave(first.state));
  assert.ok(restored.player.childhood.months.length === 1);
});

test("spell signatures are unique", () => {
  const signatures = new Set(SPELL_CATALOG.map(spell => resolveSchoolEffect(spell, { magicState: { control: 0 } }).signature));
  assert.equal(signatures.size, 84);
});
