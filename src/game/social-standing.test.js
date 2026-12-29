import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ensureSocialStanding,
  recordGuildDues,
  fulfillObligation,
  recordFavor,
  callFavor,
  applyMonthlySocialStanding,
  createSocialStandingState,
} from "./social-standing.js";

test("ensureSocialStanding creates versioned state", () => {
  const player = {};
  const standing = ensureSocialStanding(player);
  assert.equal(standing.version, 1);
  assert.ok(Array.isArray(standing.obligations));
  assert.ok(Array.isArray(standing.favors));
});

test("recordGuildDues requires membership and bounds amount", () => {
  const player = { guild: { organizationId: "test-guild" }, money: 100 };
  const result = recordGuildDues(player, 50, 3);
  assert.equal(result.ok, true);
  assert.equal(result.obligation.amount, 20); // bounded
  assert.equal(player.socialStanding.obligations.length, 1);
});

test("recordGuildDues rejects without membership", () => {
  const player = { money: 100 };
  const result = recordGuildDues(player, 5, 1);
  assert.equal(result.ok, false);
});

test("fulfillObligation transfers existing money only", () => {
  const player = { guild: { organizationId: "test-guild" }, money: 10 };
  recordGuildDues(player, 5, 2);
  const id = player.socialStanding.obligations[0].id;
  const result = fulfillObligation(player, id);
  assert.equal(result.ok, true);
  assert.equal(player.money, 5);
  assert.equal(player.socialStanding.obligations[0].status, "fulfilled");
});

test("fulfillObligation refuses insufficient funds", () => {
  const player = { guild: { organizationId: "test-guild" }, money: 2 };
  recordGuildDues(player, 5, 2);
  const id = player.socialStanding.obligations[0].id;
  const result = fulfillObligation(player, id);
  assert.equal(result.ok, false);
  assert.equal(player.money, 2);
});

test("recordFavor and callFavor require standing and do not create money", () => {
  const player = { money: 50 };
  recordFavor(player, "merchants", 2);
  const favorId = player.socialStanding.favors[0].id;
  const low = callFavor(player, favorId, { byAudience: { merchants: 40 } });
  assert.equal(low.ok, false);
  const high = callFavor(player, favorId, { byAudience: { merchants: 70 } });
  assert.equal(high.ok, true);
  assert.equal(player.money, 50); // no money change
  assert.equal(player.socialStanding.privileges.length, 1);
});

test("applyMonthlySocialStanding marks overdue and expires privileges deterministically", () => {
  const player = { guild: { organizationId: "test" } };
  recordGuildDues(player, 5, 1);
  recordFavor(player, "local-residents");
  const favorId = player.socialStanding.favors[0].id;
  callFavor(player, favorId, { byAudience: { "local-residents": 80 } });
  player.socialStanding.privileges[0].expiresMonth = 2;
  const result = applyMonthlySocialStanding(player, 3);
  assert.equal(result.overdue, 1);
  assert.equal(player.socialStanding.obligations[0].status, "overdue");
  assert.equal(player.socialStanding.privileges.length, 0);
});

test("createSocialStandingState is pure and bounded", () => {
  const a = createSocialStandingState();
  const b = createSocialStandingState();
  assert.notStrictEqual(a, b);
  assert.equal(a.obligations.length, 0);
});
