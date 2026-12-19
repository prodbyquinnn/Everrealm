import test from "node:test";
import assert from "node:assert/strict";
import { canon, canonLocations, canonApprovalQueue } from "./canon.js";
import { freshGame } from "./engine.js";

test("Everrealm declares the manhwa as its source of truth", () => {
  assert.equal(canon.title, "The Sovereign of Shadows");
  assert.match(canon.relationship, /inside the manhwa/);
  assert.ok(canon.canonRules.some(rule => rule.includes("source of truth")));
});

test("known kingdoms and protagonist facts match established canon", () => {
  assert.equal(canon.setting.kingdomCount, 12);
  assert.deepEqual(canon.kingdoms.map(item => item.name), ["Vaeldorn", "Dravak", "Noxhaven"]);
  assert.equal(canon.characters.find(item => item.id === "riyu-kizuana").ageAtKnownBookTwoOpening, 15);
  assert.equal(canon.characters.find(item => item.id === "tensora-kizuana").ageAtKnownBookTwoOpening, 12);
});

test("unconfirmed lore stays in an explicit approval queue", () => {
  assert.ok(canonApprovalQueue.length >= 5);
  assert.equal(canonLocations.find(item => item.id === "vaeldorn").accessible, true);
  assert.ok(canonLocations.every(item => item.canon === true));
});

test("new game state carries the manhwa canon authority", () => {
  const game = freshGame();
  assert.equal(game.world.setting.title, "The Sovereign of Shadows");
  assert.equal(game.world.setting.canonAuthority, "approved-story-bible");
  assert.equal(game.world.setting.timelineMode, "canon-respectful");
});
