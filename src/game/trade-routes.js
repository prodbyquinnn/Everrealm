// Phase 46 slice — Regional trade routes and logistics expansion.
// Deterministic inter-kingdom goods movement driven by price differentials,
// bounded by route capacity and risk. Compatible expansion only.
// Does not invent named kingdoms beyond existing catalog anchors.

import { kingdomCatalog, goodsCatalog } from "./living-ledger.js";

export const ROUTE_VERSION = 1;

// Sparse undirected route graph. Named anchors use canon ids; others use placeholders.
// Capacity is monthly volume units; baseRisk is 0–100.
const ROUTE_DEFINITIONS = [
  { id: "vaeldorn-dravak", from: "vaeldorn", to: "dravak", capacity: 120, baseRisk: 15, travelMonths: 1 },
  { id: "vaeldorn-noxhaven", from: "vaeldorn", to: "noxhaven", capacity: 90, baseRisk: 25, travelMonths: 1 },
  { id: "dravak-kingdom-04", from: "dravak", to: "kingdom-04", capacity: 80, baseRisk: 20, travelMonths: 1 },
  { id: "noxhaven-kingdom-05", from: "noxhaven", to: "kingdom-05", capacity: 70, baseRisk: 30, travelMonths: 1 },
  { id: "kingdom-04-kingdom-06", from: "kingdom-04", to: "kingdom-06", capacity: 60, baseRisk: 18, travelMonths: 1 },
  { id: "kingdom-05-kingdom-07", from: "kingdom-05", to: "kingdom-07", capacity: 55, baseRisk: 22, travelMonths: 1 },
  { id: "kingdom-06-kingdom-08", from: "kingdom-06", to: "kingdom-08", capacity: 50, baseRisk: 28, travelMonths: 1 },
  { id: "kingdom-07-kingdom-09", from: "kingdom-07", to: "kingdom-09", capacity: 45, baseRisk: 25, travelMonths: 1 },
  { id: "kingdom-08-kingdom-10", from: "kingdom-08", to: "kingdom-10", capacity: 40, baseRisk: 32, travelMonths: 1 },
  { id: "kingdom-09-kingdom-11", from: "kingdom-09", to: "kingdom-11", capacity: 35, baseRisk: 35, travelMonths: 1 },
  { id: "kingdom-10-kingdom-12", from: "kingdom-10", to: "kingdom-12", capacity: 30, baseRisk: 40, travelMonths: 1 }
];

export function getTradeRoutes() {
  return structuredClone(ROUTE_DEFINITIONS);
}

export function effectiveRouteCapacity(route, fromMarket, toMarket) {
  const risk = Math.max(fromMarket?.routes?.risk || 0, toMarket?.routes?.risk || 0, route.baseRisk);
  const riskFactor = Math.max(0, 1 - risk / 100);
  const active = (fromMarket?.routes?.active !== false) && (toMarket?.routes?.active !== false);
  if (!active) return 0;
  return Math.floor(route.capacity * riskFactor);
}

/**
 * Move goods from higher-price markets toward lower-price markets along routes.
 * Conserves total supply. Records logistics events. Deterministic given market state.
 */
export function simulateTradeLogistics(ledger) {
  if (!ledger || !ledger.kingdoms) throw new Error("Invalid ledger for logistics.");
  const next = structuredClone(ledger);
  const routes = getTradeRoutes();
  const flows = [];

  for (const route of routes) {
    const fromMarket = next.kingdoms[route.from];
    const toMarket = next.kingdoms[route.to];
    if (!fromMarket || !toMarket) continue;

    const capacity = effectiveRouteCapacity(route, fromMarket, toMarket);
    if (capacity < 1) continue;

    // For each good, compute price differential and move a fraction of capacity.
    for (const good of goodsCatalog) {
      const fromRow = fromMarket.goods[good.id];
      const toRow = toMarket.goods[good.id];
      if (!fromRow || !toRow) continue;

      const priceDiff = fromRow.price - toRow.price;
      if (Math.abs(priceDiff) < 0.5) continue; // negligible arbitrage

      // Direction: sell from expensive to cheap (reduce supply where price high, increase where low)
      const exporter = priceDiff > 0 ? fromMarket : toMarket;
      const importer = priceDiff > 0 ? toMarket : fromMarket;
      const expRow = exporter.goods[good.id];
      const impRow = importer.goods[good.id];

      const volume = Math.min(
        Math.floor(capacity * 0.15 * Math.min(1, Math.abs(priceDiff) / 10)),
        Math.floor(expRow.supply * 0.05)
      );
      if (volume < 1) continue;

      expRow.supply = Math.max(1, expRow.supply - volume);
      impRow.supply += volume;

      flows.push({
        routeId: route.id,
        goodId: good.id,
        from: exporter.kingdomId,
        to: importer.kingdomId,
        volume,
        priceDiff: Math.abs(priceDiff),
        month: next.monthsSimulated + 1
      });
    }
  }

  if (flows.length) {
    next.logistics = next.logistics || { version: ROUTE_VERSION, totalVolume: 0, lastFlows: [] };
    next.logistics.totalVolume = (next.logistics.totalVolume || 0) + flows.reduce((s, f) => s + f.volume, 0);
    next.logistics.lastFlows = flows.slice(-50);
    next.logistics.lastMonth = next.monthsSimulated + 1;
  }

  return { ledger: next, flows };
}
