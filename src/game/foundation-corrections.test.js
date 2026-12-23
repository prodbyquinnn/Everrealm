import test from "node:test";
import assert from "node:assert/strict";
import { createMagicState, regenMana } from "./magic.js";
import { SPELL_CATALOG, learnSpell, spellsForSchool } from "./spells.js";
import { effectiveCost, resolveSchoolEffect, SCHOOL_IDENTITY, distinctEffects } from "./spell-effects.js";
import { resolveSpellStrike } from "./spell-combat.js";
import { createBirth, applyChildhoodDecision, availableChildhoodDecisions } from "./reincarnation.js";
import { freshGame, migrateSave, SAVE_VERSION, act, advanceTime } from "./engine.js";
import { validateVaelRiver, VAEL_RIVER } from "./world/vael-river.js";
import { canTravel } from "./world/travel-graph.js";
import { settleLivelihoodMonth } from "./livelihood.js";

test("mana regenerates once per day and respects capacity", () => {
  const magic = createMagicState();
  magic.mana = 0;
  magic.manaRegen = 2;
  regenMana(magic, 1);
  assert.equal(magic.mana, 2);
  regenMana(magic, 1);
  assert.equal(magic.mana, 2);
  magic.mana = magic.manaCapacity;
  regenMana(magic, 2);
  assert.equal(magic.mana, magic.manaCapacity);
});

test("efficiency lowers actual casting cost", () => {
  const spell = spellsForSchool("flame")[0];
  const low = effectiveCost(spell, { efficiency: 0 });
  const high = effectiveCost(spell, { efficiency: 100 });
  assert.ok(high < low);
  assert.ok(high >= 1);
});

test("twelve schools have distinct effect kinds", () => {
  assert.equal(distinctEffects(), 12);
  const kinds = new Set(SPELL_CATALOG.map(spell => resolveSchoolEffect(spell, { magicState: { control: 0 } }).kind));
  assert.equal(kinds.size, 12);
  const flame = resolveSchoolEffect(spellsForSchool("flame")[2], { magicState: { control: 0 } });
  const life = resolveSchoolEffect(spellsForSchool("life")[0], { magicState: { control: 0 } });
  assert.equal(flame.kind, "burn");
  assert.ok(flame.damage > 0);
  assert.equal(life.kind, "heal");
  assert.ok(life.heal > 0);
});

test("casting spends reduced mana and applies school effect", () => {
  const player = { health: 100, magicState: createMagicState() };
  player.magicState.efficiency = 50;
  learnSpell(player.magicState, "ember-spark");
  const before = player.magicState.mana;
  const foe = { health: 40 };
  const result = resolveSpellStrike(player, foe, "ember-spark");
  assert.equal(result.ok, true);
  assert.equal(result.effect.kind, "burn");
  assert.ok(player.magicState.mana < before);
  assert.ok(foe.health < 40);
});

test("childhood decision changes a skill and cannot be repeated", () => {
  const state = freshGame({ seed: 7 });
  state.player.age = 6;
  const options = availableChildhoodDecisions(state.player);
  assert.ok(options.length > 0);
  const first = options[0];
  const before = state.player.skills[first.skill] || 0;
  const result = act(state, { type: "childhood-decision", id: first.id });
  assert.equal(result.ok, true);
  assert.equal(result.state.player.skills[first.skill], before + 1);
  const again = act(result.state, { type: "childhood-decision", id: first.id });
  assert.equal(again.ok, false);
});

test("existing age is preserved on migration", () => {
  const old = freshGame({ seed: 3 });
  old.version = 12;
  old.player.age = 27;
  old.player.money = 88;
  const migrated = migrateSave(old);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.equal(migrated.player.age, 27);
  assert.equal(migrated.player.money, 88);
});

test("versions 10 and 12 migrate without resetting age or money", () => {
  for (const version of [10, 12]) {
    const old = freshGame({ seed: version });
    old.version = version;
    old.player.age = 40;
    old.player.money = 100 + version;
    const migrated = migrateSave(old);
    assert.equal(migrated.player.age, 40);
    assert.equal(migrated.player.money, 100 + version);
  }
});

test("vael river follows the approved course and excludes noxhaven", () => {
  validateVaelRiver();
  assert.equal(VAEL_RIVER.course[0].region, "highreach");
  assert.equal(VAEL_RIVER.noxhavenOnMainChannel, false);
  assert.ok(VAEL_RIVER.course.some(stop => stop.id === "thorntributary"));
  assert.ok(VAEL_RIVER.course.some(stop => stop.id === "eastfeed"));
});

test("unlicensed highreach pass remains blocked", () => {
  const gate = canTravel("vaeldorn", "aerie", []);
  assert.equal(gate.ok, false);
});

test("livelihood month does not grant progress without activity", () => {
  const player = freshGame().player;
  player.livelihood.activePaths = ["employment", "magic"];
  const result = settleLivelihoodMonth(player);
  assert.equal(result.notes.length, 0);
  player.job = { title: "Clerk" };
  const worked = settleLivelihoodMonth(player);
  assert.ok(worked.notes.includes("employment continued"));
});

test("name pools are larger than the previous fixed set", () => {
  const births = Array.from({ length: 40 }, (_, i) => createBirth({ seed: i * 13 + 1 }).name);
  assert.ok(new Set(births).size > 12);
});
