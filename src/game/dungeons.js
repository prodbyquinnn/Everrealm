// Phase 42: bounded dungeon pressure and outbreak consequences.
// Uses existing kingdom regions. No new cities or borders.

import { KINGDOMS } from "./world/kingdoms.js";
import { applyKingdomShock } from "./living-ledger.js";

export const PRESSURE_MAX = 100;
export const PRESSURE_GAIN = 8;
export const CLEAR_REDUCTION = 35;

const TIERS = [1, 2, 3];

export function createDungeonRegistry() {
  return {
    version: 1,
    dungeons: KINGDOMS.map((kingdom, index) => ({
      id: kingdom.id + "-delve",
      name: kingdom.name + " Delve",
      kingdomId: kingdom.id,
      regionId: kingdom.capitalId,
      tier: TIERS[index % TIERS.length],
      pressure: 0,
      lastClearedMonth: 0,
      outbreak: null,
      outbreaks: []
    }))
  };
}

export function ensureDungeonState(world) {
  if (!world.dungeons || world.dungeons.version !== 1 || !Array.isArray(world.dungeons.dungeons)) {
    world.dungeons = createDungeonRegistry();
  }
  return world.dungeons;
}

export function getDungeon(world, id) {
  return ensureDungeonState(world).dungeons.find(dungeon => dungeon.id === id) || null;
}

export function severity(dungeon) {
  return Math.max(1, Math.round(dungeon.tier * (dungeon.pressure / 25)));
}

export function advanceDungeonMonth(world, ledger) {
  const state = ensureDungeonState(world);
  const events = [];
  for (const dungeon of state.dungeons) {
    if (dungeon.outbreak?.status === "active") continue;
    dungeon.pressure = Math.min(PRESSURE_MAX, dungeon.pressure + PRESSURE_GAIN);
    if (dungeon.pressure >= PRESSURE_MAX && !dungeon.outbreak) {
      const record = {
        id: "outbreak-" + dungeon.id + "-" + (ledger.monthsSimulated || 0),
        dungeonId: dungeon.id,
        kingdomId: dungeon.kingdomId,
        regionId: dungeon.regionId,
        tier: dungeon.tier,
        pressure: dungeon.pressure,
        severity: severity(dungeon),
        status: "active",
        month: ledger.monthsSimulated || 0
      };
      dungeon.outbreak = record;
      dungeon.outbreaks = [...dungeon.outbreaks, record].slice(-12);
      const market = ledger.kingdoms?.[dungeon.kingdomId];
      if (market) {
        ledger.kingdoms[dungeon.kingdomId] = applyKingdomShock(market, { type: "dungeon-break" });
        ledger.kingdoms[dungeon.kingdomId].routes.risk = Math.min(100, ledger.kingdoms[dungeon.kingdomId].routes.risk + record.severity);
      }
      events.push(record);
    }
  }
  return { state, events };
}

export function clearDungeon(world, id, month) {
  const dungeon = getDungeon(world, id);
  if (!dungeon) return { ok: false, message: "Unknown dungeon." };
  if (dungeon.outbreak?.status === "active") return { ok: false, message: "Resolve the outbreak before clearing." };
  dungeon.pressure = Math.max(0, dungeon.pressure - CLEAR_REDUCTION);
  dungeon.lastClearedMonth = month;
  return { ok: true, message: dungeon.name + " pressure reduced to " + dungeon.pressure + "." };
}

export function resolveOutbreak(world, id) {
  const dungeon = getDungeon(world, id);
  if (!dungeon?.outbreak || dungeon.outbreak.status !== "active") return { ok: false, message: "No active outbreak." };
  dungeon.outbreak.status = "resolved";
  dungeon.outbreaks = dungeon.outbreaks.map(item => item.id === dungeon.outbreak.id ? { ...item, status: "resolved" } : item);
  dungeon.pressure = Math.max(0, dungeon.pressure - 50);
  const resolved = dungeon.outbreak;
  dungeon.outbreak = null;
  return { ok: true, message: dungeon.name + " outbreak resolved. Pressure is " + dungeon.pressure + ".", record: resolved };
}

export function nearbyTravelPenalty(world, regionId) {
  const active = ensureDungeonState(world).dungeons.find(dungeon => dungeon.regionId === regionId && dungeon.outbreak?.status === "active");
  return active ? active.outbreak.severity : 0;
}
