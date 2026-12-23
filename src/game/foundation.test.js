import test from "node:test";
import assert from "node:assert/strict";
import { KINGDOMS, allCityIds, validateKingdomCanon } from "./world/kingdoms.js";
import { validateLocations, getLocation, resolveLocationId } from "./world/locations.js";
import { canTravel, validateTravelGraph } from "./world/travel-graph.js";
import { MAGIC_SCHOOLS, createMagicState } from "./magic.js";
import { SPELL_CATALOG, validateCatalog, learnSpell } from "./spells.js";
import { createBirth, lifeStage } from "./reincarnation.js";
import { freshGame, SAVE_VERSION, migrateSave, act } from "./engine.js";
import { marketPrice } from "./research-economy.js";

test("twelve kingdoms and forty-six cities", () => {
  validateKingdomCanon();
  assert.equal(KINGDOMS.length, 12);
  assert.equal(allCityIds().length, 46);
  assert.equal(new Set(allCityIds()).size, 46);
});

test("locations preserve Vaeldorn anchors and Fort Kizuana estate", () => {
  validateLocations();
  assert.equal(getLocation("stonewake").name, "Stonewake Crossing");
  assert.equal(getLocation("stonewake-city").name, "Stonewake");
  assert.equal(getLocation("fort-kizuana").kind, "estate");
});

test("travel graph enforces canon and licenses", () => {
  validateTravelGraph();
  assert.equal(canTravel("cinderport", "vaeldorn").ok, false);
  assert.equal(canTravel("noxhaven", "stillwater").ok, true);
  assert.equal(canTravel("noxhaven", "stillwater").edge.mode, "sea");
  assert.equal(canTravel("westgate-pass", "aerie").ok, false);
  assert.equal(canTravel("westgate-pass", "aerie", ["highreach"]).ok, true);
});

test("twelve schools and eighty-four spells", () => {
  validateCatalog();
  assert.equal(MAGIC_SCHOOLS.length, 12);
  assert.equal(SPELL_CATALOG.length, 84);
});

test("new life begins at age zero with generated name and family", () => {
  const birth = createBirth({ seed: 42, kingdomId: "vaeldorn" });
  assert.equal(birth.age, 0);
  assert.equal(birth.stage, "infancy");
  assert.ok(birth.name.includes(" "));
  assert.ok(birth.family.mother && birth.family.father);
  const game = freshGame({ seed: 42, kingdomId: "vaeldorn" });
  assert.equal(game.player.age, 0);
  assert.equal(game.version, SAVE_VERSION);
  assert.equal(SAVE_VERSION, 13);
});

test("legacy save keeps age and does not relocate", () => {
  const legacy = { version: 11, player: { name: "Arielle Veyne", age: 16, location: "Vaeldorn", money: 50, skills: {}, inventory: {} }, world: { livingLedger: null, stats: { days: 3 } } };
  const migrated = migrateSave(legacy);
  assert.equal(migrated.player.age, 16);
  assert.equal(migrated.player.location, "Vaeldorn");
  assert.equal(migrated.player.locationId, "vaeldorn");
  assert.equal(migrated.player.money, 50);
  assert.equal(migrated.version, 13);
});

test("unknown legacy location is flagged, not replaced", () => {
  const legacy = { version: 11, player: { name: "Aster", age: 20, location: "Asterfall", money: 10, skills: {} }, world: {} };
  const migrated = migrateSave(legacy);
  assert.equal(migrated.player.location, "Asterfall");
  assert.equal(migrated.player.locationUnresolved, true);
});

test("casting spends mana and travel uses the graph", () => {
  const game = freshGame({ seed: 7, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.money = 100;
  game.player.magicState = createMagicState();
  game.player.magicState.mana = 20;
  game.player.magicState.manaCapacity = 40;
  const learned = learnSpell(game.player.magicState, "ember-spark");
  assert.equal(learned.ok, true);
  const cast = act(game, { type: "cast", id: "ember-spark" });
  assert.equal(cast.ok, true);
  assert.ok(cast.state.player.magicState.mana < 20);
  const blocked = act(cast.state, { type: "travel", id: "aerie" });
  assert.equal(blocked.ok, false);
  const local = act(cast.state, { type: "travel", id: "copperrow" });
  assert.equal(local.ok, true);
  assert.equal(local.state.player.locationId, "copperrow");
});

test("price formula stays within approved bounds", () => {
  const low = marketPrice(10, 1, 100);
  const high = marketPrice(10, 100, 1);
  assert.ok(low >= 2);
  assert.ok(high <= 40);
});

test("life stages follow age", () => {
  assert.equal(lifeStage(0), "infancy");
  assert.equal(lifeStage(8), "childhood");
  assert.equal(lifeStage(16), "adulthood");
});

test("legacy name resolves", () => {
  assert.equal(resolveLocationId("Vaeldorn"), "vaeldorn");
  assert.equal(resolveLocationId("Asterfall"), null);
});
