import test from "node:test";
import assert from "node:assert/strict";
import {
  createReputationAudiencesState,
  applyReputationEvidence,
  applyMonthlyReputationDecay,
  audienceStanding,
  AUDIENCES,
  NEUTRAL,
} from "./reputation-audiences.js";

test("fresh reputation audiences start neutral", () => {
  const s = createReputationAudiencesState();
  assert.equal(s.version, 1);
  for (const a of AUDIENCES) assert.equal(s.byAudience[a], NEUTRAL);
  assert.equal(s.evidence.length, 0);
});

test("evidence-based change is applied and clamped", () => {
  let s = createReputationAudiencesState();
  s = applyReputationEvidence(s, { audience: "merchants", delta: 15, source: "fair-trade", day: 10, note: "honest deal" });
  assert.equal(s.byAudience.merchants, 65);
  assert.equal(s.evidence.length, 1);
  s = applyReputationEvidence(s, { audience: "merchants", delta: 50, source: "overpay", day: 11 });
  assert.equal(s.byAudience.merchants, 100);
  s = applyReputationEvidence(s, { audience: "city-watch", delta: -60, source: "brawl", day: 12 });
  assert.equal(s.byAudience["city-watch"], 0);
});

test("unknown audience is ignored", () => {
  let s = createReputationAudiencesState();
  s = applyReputationEvidence(s, { audience: "invented-faction", delta: 20, source: "test" });
  assert.equal(s.byAudience["local-residents"], NEUTRAL);
  assert.equal(s.evidence.length, 0);
});

test("monthly decay moves toward neutral", () => {
  let s = createReputationAudiencesState();
  s.byAudience.merchants = 80;
  s.byAudience["city-watch"] = 20;
  s = applyMonthlyReputationDecay(s, 5);
  assert.equal(s.byAudience.merchants, 79);
  assert.equal(s.byAudience["city-watch"], 21);
  assert.equal(s.lastMonth, 5);
  // idempotent same month
  const again = applyMonthlyReputationDecay(s, 5);
  assert.equal(again.byAudience.merchants, 79);
});

test("audience standing thresholds", () => {
  assert.equal(audienceStanding(85), "respected");
  assert.equal(audienceStanding(70), "trusted");
  assert.equal(audienceStanding(50), "neutral");
  assert.equal(audienceStanding(30), "distrusted");
  assert.equal(audienceStanding(10), "unwelcome");
});

test("evidence history is bounded", () => {
  let s = createReputationAudiencesState();
  for (let i = 0; i < 60; i++) {
    s = applyReputationEvidence(s, { audience: "local-residents", delta: 1, source: "chat", day: i });
  }
  assert.equal(s.evidence.length, 48);
  assert.equal(s.evidence[0].day, 12); // oldest retained is 60-48=12
});
