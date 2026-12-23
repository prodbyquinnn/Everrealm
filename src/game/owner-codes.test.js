import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { freshGame, validateState } from "./engine.js";
import { parseOwnerCode, applyOwnerCode } from "./owner-codes.js";

test("owner code input parses and executes existing commands", () => {
  assert.equal(parseOwnerCode("  GRANT_GOLD ").action, "grant_gold");
  assert.equal(parseOwnerCode("unknown-code").ok, false);
  const game = freshGame({ name: "Owner" });
  const gold = applyOwnerCode(game, "grant_gold");
  assert.equal(gold.ok, true);
  assert.equal(gold.state.player.money, 5000000);
  const skills = applyOwnerCode(gold.state, "max_skills");
  assert.equal(skills.state.player.skills.swordsmanship, 100);
  const magic = applyOwnerCode(skills.state, "max_magic");
  assert.equal(magic.state.player.magicState.rank, "SS");
  const restored = applyOwnerCode({ ...magic.state, player: { ...magic.state.player, health: 10, magicState: { ...magic.state.player.magicState, mana: 0, manaCapacity: 210 } } }, "restore_stats");
  assert.equal(restored.state.player.health, 100);
  assert.equal(restored.state.player.magicState.mana, 210);
  validateState(restored.state);
});

test("owner panel connects the code field to submit", () => {
  const source = readFileSync(new URL("../components/AccountFeedback.jsx", import.meta.url), "utf8");
  assert.match(source, /onChange=\{e=>setOwnerCode/);
  assert.match(source, /onSubmit=\{submitOwnerCode\}/);
  assert.match(source, /e\.key==="Enter"/);
  assert.match(source, /parseOwnerCode\(ownerCode\)/);
  assert.match(source, /role!=="owner"/);
});
