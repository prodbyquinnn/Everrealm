import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createRumorState,
  seedRumor,
  applyMonthlyRumorPropagation,
  ensureRumorState,
  RUMOR_TOPICS,
} from "./rumor-propagation.js";
import { createReputationAudiencesState, applyReputationEvidence } from "./reputation-audiences.js";

test("rumor seed is bounded and does not create money", () => {
  const state = createRumorState();
  const result = seedRumor(state, { topic: "trade-disruption", strength: 10, originKingdomId: "vaeldorn", startMonth: 1 });
  assert.equal(result.ok, true);
  assert.equal(result.rumor.strength, 5); // clamped
  assert.equal(result.state.active.length, 1);
  // No money fields touched
  assert.equal(result.state.money, undefined);
});

test("unknown topic rejected", () => {
  const result = seedRumor(createRumorState(), { topic: "unapproved-canon" });
  assert.equal(result.ok, false);
  assert.equal(result.state.active.length, 0);
});

test("monthly propagation is deterministic, expires, produces bounded evidence, no money", () => {
  let state = createRumorState();
  const seeded = seedRumor(state, { topic: "local-unrest", strength: 3, originKingdomId: "vaeldorn", audiences: ["local-residents"], startMonth: 0 });
  state = seeded.state;
  const kingdoms = ["vaeldorn", "dravak"];
  const tick1 = applyMonthlyRumorPropagation(state, 1, kingdoms);
  assert.equal(tick1.expiredCount, 0);
  assert.equal(tick1.state.active[0].strength, 2);
  assert.ok(tick1.evidence.length > 0);
  assert.equal(tick1.evidence[0].delta, -1);
  // Apply to reputation and confirm no money
  let rep = createReputationAudiencesState();
  rep = applyReputationEvidence(rep, tick1.evidence);
  assert.ok(rep.byAudience["local-residents"] < 50);
  const tick3 = applyMonthlyRumorPropagation(tick1.state, 3, kingdoms);
  assert.equal(tick3.expiredCount, 1);
  assert.equal(tick3.state.active.length, 0);
  assert.equal(tick3.state.history.length, 1);
  // Conservation: reputation change is the only side effect
  assert.equal(tick3.state.money, undefined);
});

test("ensureRumorState hydrates fresh player", () => {
  const player = {};
  const rumors = ensureRumorState(player);
  assert.equal(rumors.version, 1);
  assert.equal(rumors.active.length, 0);
  assert.equal(player.rumors, rumors);
});

test("history is capped and topics are from approved list", () => {
  let state = createRumorState();
  for (let i = 0; i < 20; i++) {
    const topic = RUMOR_TOPICS[i % RUMOR_TOPICS.length];
    const res = seedRumor(state, { topic, strength: 2, startMonth: i });
    state = res.state;
  }
  // Force many expirations
  const final = applyMonthlyRumorPropagation(state, 100, ["vaeldorn"]);
  assert.ok(final.state.history.length <= 16);
  assert.ok(final.state.active.every(r => RUMOR_TOPICS.includes(r.topic)));
});
