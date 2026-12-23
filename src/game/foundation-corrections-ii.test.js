import test from "node:test";
import assert from "node:assert/strict";
import { createMagicState } from "./magic.js";
import { learnSpell } from "./spells.js";
import { resolveSpellStrike } from "./spell-combat.js";
import { spellPurpose } from "./spell-effects.js";
import { SPELL_CATALOG as CATALOG } from "./spells.js";
import { freshGame, act, exportSave, importSave } from "./engine.js";
import { simulateNpcDay } from "./npc-simulation.js";
import { planNpcStep } from "./npc-simulation.js";
import { availableChildhoodDecisions } from "./reincarnation.js";
import { settleLivelihoodMonth } from "./livelihood.js";
import { riverRoute, validateVaelRiver } from "./world/vael-river.js";
import { canTravel } from "./world/travel-graph.js";

test("void self-damage is applied exactly once", () => {
  const player = { health: 100, magicState: createMagicState() };
  learnSpell(player.magicState, "nick");
  const foe = { health: 40 };
  const result = resolveSpellStrike(player, foe, "nick");
  assert.equal(result.ok, true);
  assert.equal(player.health, 100 - result.effect.selfDamage);
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.magicState = createMagicState();
  learnSpell(game.player.magicState, "nick");
  const before = game.player.health;
  const cast = act(game, { type: "cast", id: "nick" });
  assert.equal(cast.ok, true);
  assert.equal(cast.state.player.health, before - result.effect.selfDamage);
});

test("unknown NPC location is preserved and not teleported", () => {
  const npc = { id: "n1", location: "Losthold", job: "Clerk", wealth: 10, relationship: 1, memories: [], routineSeed: 3 };
  const result = simulateNpcDay([npc], 1, "Vaeldorn", () => ({ morning: "Work" }), [{ name: "Vaeldorn" }]);
  assert.equal(result.npcs[0].location, "Losthold");
  assert.equal(result.npcs[0].id, "n1");
  assert.equal(result.npcs[0].locationInvalid, true);
});

test("restricted passage remains blocked for NPC step", () => {
  const npc = { id: "n2", location: "vaeldorn", locationId: "vaeldorn", licenses: [], routineSeed: 1, memories: [] };
  const gate = canTravel("vaeldorn", "aerie", []);
  assert.equal(gate.ok, false);
  const step = planNpcStep(npc, 1);
  assert.notEqual(step.npc.location, "aerie");
});

test("childhood choices are available at age six and survive save", () => {
  const game = freshGame({ seed: 4, kingdomId: "vaeldorn" });
  game.player.age = 6;
  const options = availableChildhoodDecisions(game.player);
  assert.ok(options.length > 0);
  const chosen = act(game, { type: "childhood-decision", id: options[0].id });
  assert.equal(chosen.ok, true);
  const restored = importSave(exportSave(chosen.state));
  assert.equal(restored.player.childhood.decisions[0].id, options[0].id);
});

test("spell fatigue blocks a second cast", () => {
  const game = freshGame({ seed: 2, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.magicState = createMagicState();
  learnSpell(game.player.magicState, "ember-spark");
  const first = act(game, { type: "cast", id: "ember-spark" });
  assert.equal(first.ok, true);
  const second = act(first.state, { type: "cast", id: "ember-spark" });
  assert.equal(second.ok, false);
});

test("every spell has a documented purpose and school kind", () => {
  assert.equal(CATALOG.length, 84);
  for (const spell of CATALOG) {
    const purpose = spellPurpose(spell);
    assert.ok(purpose.includes("via"));
  }
});

test("crafting exploration social and political need activity", () => {
  const player = freshGame().player;
  player.livelihood.activePaths = ["crafting", "exploration", "social", "political"];
  assert.equal(settleLivelihoodMonth(player).notes.length, 0);
  player.skills.craft = 1;
  player.skills.exploration = 1;
  player.relationships = { a: 1 };
  player.influence = 1;
  const worked = settleLivelihoodMonth(player);
  assert.ok(worked.notes.includes("crafting improved"));
  assert.ok(worked.notes.includes("exploration improved"));
  assert.ok(worked.notes.includes("social standing improved"));
  assert.ok(worked.notes.includes("political standing improved"));
});

test("river groundwork keeps noxhaven off the channel", () => {
  validateVaelRiver();
  assert.ok(riverRoute("vaeldorn", "riverfen"));
  assert.equal(riverRoute("noxhaven", "vaeldorn"), null);
});
