import { test } from "node:test";
import assert from "node:assert/strict";
import { createRumorState, ensureRumorState, propagateRumors, inquireRumor } from "./rumor-propagation.js";

test("rumor state initializes empty", () => {
  const state = createRumorState();
  assert.equal(state.version, 1);
  assert.equal(state.activeRumors.length, 0);
  assert.equal(state.processedEventIds.length, 0);
});

test("rumors originate only from provided events and are deterministic", () => {
  const world = {
    chronicle: [
      { id: "evt-1", type: "market-shock", text: "Grain prices rose in Vaeldorn", regionId: "vaeldorn" },
    ],
    livingLedger: { chronicle: [] },
  };
  const player = { kingdomId: "vaeldorn", skills: { knowledge: 60 }, reputation: 5, socialStanding: { favors: [] } };

  const result1 = propagateRumors(world, player, 5);
  assert.equal(result1.generated, 1);
  assert.equal(result1.rumors.activeRumors.length, 1);
  assert.equal(result1.rumors.activeRumors[0].originEventId, "evt-1");
  assert.ok(result1.rumors.activeRumors[0].accuracy >= 30 && result1.rumors.activeRumors[0].accuracy <= 100);
  assert.ok(result1.rumors.activeRumors[0].summary.includes("Grain") || result1.rumors.activeRumors[0].summary.includes("Word of"));

  // Second call same month does nothing
  const result2 = propagateRumors(world, player, 5);
  assert.equal(result2.generated, 0);
  assert.equal(result2.rumors.activeRumors.length, 1);
});

test("channel and accuracy vary by location and knowledge without being arbitrary", () => {
  const event = { id: "evt-2", type: "route-disrupted", text: "Route to Dravak delayed", regionId: "dravak" };
  const world = { chronicle: [event], livingLedger: { chronicle: [] } };

  const localPlayer = { kingdomId: "dravak", skills: { knowledge: 70 }, reputation: 0 };
  const distantPlayer = { kingdomId: "vaeldorn", skills: { knowledge: 20 }, reputation: 0 };

  const local = propagateRumors(structuredClone(world), localPlayer, 3);
  const distant = propagateRumors(structuredClone(world), distantPlayer, 3);

  assert.equal(local.rumors.activeRumors[0].channel, "direct-witness");
  assert.ok(local.rumors.activeRumors[0].accuracy > distant.rumors.activeRumors[0].accuracy);
  assert.equal(distant.rumors.activeRumors[0].channel, "distant-report");
});

test("inquiry requires knowledge and improves accuracy slightly; no rewards", () => {
  const world = { chronicle: [{ id: "evt-3", text: "Test event" }], livingLedger: { chronicle: [] } };
  const player = { kingdomId: "vaeldorn", skills: { knowledge: 50 }, reputation: 0 };
  propagateRumors(world, player, 1);
  const rumor = world.rumors.activeRumors[0];
  const before = rumor.accuracy;

  const lowKnowledge = inquireRumor(world, { skills: { knowledge: 10 } }, rumor.id);
  assert.equal(lowKnowledge.ok, false);

  const highKnowledge = inquireRumor(world, player, rumor.id);
  assert.equal(highKnowledge.ok, true);
  assert.ok(rumor.accuracy > before);
  assert.ok(rumor.accuracy <= 100);
  // No money or inventory changes
  assert.equal(player.money, undefined);
});

test("old rumors expire after six months; no money creation", () => {
  const world = { chronicle: [{ id: "old", text: "Old event" }], livingLedger: { chronicle: [] } };
  const player = { kingdomId: "vaeldorn", skills: { knowledge: 40 } };
  propagateRumors(world, player, 1);
  assert.equal(world.rumors.activeRumors.length, 1);

  propagateRumors(world, player, 8);
  assert.equal(world.rumors.activeRumors.length, 0);
});
