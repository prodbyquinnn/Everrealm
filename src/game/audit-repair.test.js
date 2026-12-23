import test from "node:test";
import assert from "node:assert/strict";
import { exportSave, importSave, freshGame } from "./engine.js";

test("current-version import hydrates missing approved systems", () => {
  const state = freshGame({ name: "Audit Child" });
  delete state.player.magicState;
  delete state.player.guild;
  delete state.player.livelihood;
  delete state.world.dungeons;
  delete state.world.governance;
  delete state.world.currency;
  const restored = importSave(exportSave({ ...state, version: state.version }));
  assert.equal(restored.player.magicState.mana >= 0, true);
  assert.ok(restored.player.guild);
  assert.ok(restored.player.livelihood);
  assert.ok(restored.world.dungeons);
  assert.ok(restored.world.governance);
  assert.ok(restored.world.currency);
});
