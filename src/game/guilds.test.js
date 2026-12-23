import test from "node:test";
import assert from "node:assert/strict";
import { freshGame, act, migrateSave, SAVE_VERSION } from "./engine.js";
import { KINGDOMS, allCityIds } from "./world/kingdoms.js";

function member() {
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  game.player.money = 20;
  game.player.inventory["basic-tools"] = 10;
  return act(game, { type: "join", id: "highward-house" }).state;
}

test("joining starts at initiate and blocks a second guild", () => {
  const game = freshGame({ seed: 1, kingdomId: "vaeldorn" });
  game.player.age = 16;
  const joined = act(game, { type: "join", id: "highward-house" });
  assert.equal(joined.ok, true);
  assert.equal(joined.state.player.guild.rank, "initiate");
  assert.equal(joined.state.world.organizations[0].members, 19);
  const other = act(joined.state, { type: "join", id: "lantern-society" });
  assert.equal(other.ok, false);
  const again = act(joined.state, { type: "join", id: "highward-house" });
  assert.equal(again.ok, false);
});

test("contract consumes supplies and expedition pays only from treasury", () => {
  const state = member();
  const beforeTreasury = state.world.organizations[0].treasury;
  const offered = act(state, { type: "contract-offer", id: "vaeldorn-delve" });
  assert.equal(offered.ok, true);
  const id = offered.state.player.guild.contracts[0].id;
  const accepted = act(offered.state, { type: "contract-accept", id });
  assert.equal(accepted.ok, true);
  assert.equal(accepted.state.player.inventory["basic-tools"], 5);
  const party = act(accepted.state, { type: "party-set", id, party: ["npc-1"] });
  const resolved = act(party.state, { type: "expedition-resolve", id });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.state.player.money, 32);
  assert.equal(resolved.state.world.organizations[0].treasury, beforeTreasury - 12);
  const again = act(resolved.state, { type: "expedition-resolve", id });
  assert.equal(again.ok, false);
});

test("high pressure expedition fails without a reward", () => {
  const state = member();
  state.world.dungeons.dungeons[0].pressure = 100;
  const offered = act(state, { type: "contract-offer", id: "vaeldorn-delve" });
  const id = offered.state.player.guild.contracts[0].id;
  const accepted = act(offered.state, { type: "contract-accept", id });
  const resolved = act(accepted.state, { type: "expedition-resolve", id });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.state.player.guild.contracts[0].status, "failed");
  assert.equal(resolved.state.player.money, 20);
});

test("existing membership migrates to initiate and geography is unchanged", () => {
  const old = freshGame({ seed: 2, kingdomId: "vaeldorn" });
  old.version = 12;
  old.player.age = 30;
  old.player.money = 40;
  old.player.relationships["lantern-society"] = 1;
  delete old.player.guild;
  const migrated = migrateSave(old);
  assert.equal(migrated.version, SAVE_VERSION);
  assert.equal(migrated.player.guild.organizationId, "lantern-society");
  assert.equal(migrated.player.guild.rank, "initiate");
  assert.equal(migrated.player.age, 30);
  assert.equal(KINGDOMS.length, 12);
  assert.equal(allCityIds().length, 46);
});
