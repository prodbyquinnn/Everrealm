// Phase 44: bounded kingdom governance. No new houses, titles, or currencies.

import { KINGDOMS } from "./world/kingdoms.js";

const DECISIONS = ["hold", "public-works", "route-relief"];

export function createGovernance() {
  return {
    version: 1,
    kingdoms: Object.fromEntries(KINGDOMS.map(kingdom => [kingdom.id, {
      lastDecision: null,
      publicWorks: 0,
      routeRelief: 0,
      diplomacy: {}
    }]))
  };
}

export function ensureGovernance(world) {
  if (!world.governance || world.governance.version !== 1) world.governance = createGovernance();
  return world.governance;
}

export function decide(kingdomId, month) {
  return DECISIONS[Math.abs(hash(kingdomId + "|" + month)) % DECISIONS.length];
}

export function applyMonthlyGovernance(world, ledger) {
  const governance = ensureGovernance(world);
  const events = [];
  const markets = Object.values(ledger.kingdoms || {});
  KINGDOMS.forEach((kingdom, index) => {
    const record = governance.kingdoms[kingdom.id];
    const market = markets[index];
    if (!record || !market) return;
    const choice = decide(kingdom.id, ledger.monthsSimulated || 0);
    record.lastDecision = choice;
    if (choice === "public-works" && market.treasury.balance >= 50) {
      market.treasury.balance -= 50;
      record.publicWorks += 1;
      const dungeon = world.dungeons?.dungeons?.find(item => item.kingdomId === kingdom.id);
      if (dungeon) dungeon.pressure = Math.max(0, dungeon.pressure - 4);
      events.push({ kingdomId: kingdom.id, decision: choice, spent: 50 });
    } else if (choice === "route-relief" && market.treasury.balance >= 30) {
      market.treasury.balance -= 30;
      record.routeRelief += 1;
      market.routes.risk = Math.max(0, market.routes.risk - 5);
      events.push({ kingdomId: kingdom.id, decision: choice, spent: 30 });
    } else {
      events.push({ kingdomId: kingdom.id, decision: "hold", spent: 0 });
    }
    const partner = KINGDOMS[(index + 1) % KINGDOMS.length];
    const current = record.diplomacy[partner.id] || 0;
    record.diplomacy[partner.id] = Math.max(-5, Math.min(5, current + (choice === "hold" ? 0 : 1)));
  });
  return { governance, events };
}

function hash(text) {
  let value = 0;
  for (const char of text) value = (value * 33 + char.charCodeAt(0)) >>> 0;
  return value;
}
