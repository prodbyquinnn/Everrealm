// Phase 46: Regional trade routes and logistics expansion.
// Route capacity, travel time, risk, disruptions and merchant logistics affect goods movement consistently.
// Builds on existing Living Ledger routes.risk / active and travel-graph edges. Compatible expansion only.

import { kingdomCatalog, goodsCatalog } from "./living-ledger.js";

export const ROUTE_SCHEMA_VERSION = 1;

// Canonical inter-kingdom trade corridors. Travel time in months (discrete monthly tick).
// Capacity is monthly throughput in abstract units. Risk 0-100.
export const TRADE_CORRIDORS = Object.freeze([
  { id: "vaeldorn-dravak-road", from: "vaeldorn", to: "dravak", mode: "road", baseCapacity: 120, baseTravelMonths: 1, baseRisk: 15, goodsBias: ["iron-ore", "iron-ingot", "timber"] },
  { id: "vaeldorn-noxhaven-sea", from: "vaeldorn", to: "noxhaven", mode: "sea", baseCapacity: 80, baseTravelMonths: 2, baseRisk: 25, goodsBias: ["fish", "cloth", "tea"] },
  { id: "dravak-noxhaven-pass", from: "dravak", to: "noxhaven", mode: "pass", baseCapacity: 40, baseTravelMonths: 2, baseRisk: 40, goodsBias: ["mana-crystal", "jewelry"] },
  // Generic corridors for unnamed kingdoms (pending canon names)
  ...Array.from({ length: 6 }, (_, i) => ({
    id: `corridor-k${String(i + 4).padStart(2, "0")}-hub`,
    from: `kingdom-${String(i + 4).padStart(2, "0")}`,
    to: "vaeldorn",
    mode: "road",
    baseCapacity: 60 + i * 5,
    baseTravelMonths: 1 + (i % 2),
    baseRisk: 20 + i * 3,
    goodsBias: ["grain", "timber", "cloth"]
  }))
]);

export function createLogisticsState(overrides = {}) {
  const routes = Object.fromEntries(TRADE_CORRIDORS.map(c => [c.id, {
    id: c.id,
    from: c.from,
    to: c.to,
    mode: c.mode,
    capacity: c.baseCapacity,
    travelMonths: c.baseTravelMonths,
    risk: c.baseRisk,
    active: true,
    disruption: null,
    inTransit: [],
    monthlyMoved: 0,
    lastMonth: -1
  }]));
  return {
    schemaVersion: ROUTE_SCHEMA_VERSION,
    routes,
    merchantCaravans: { active: 4, capacityUsed: 0, losses: 0 },
    ...overrides
  };
}

export function validateLogisticsState(state) {
  if (!state || state.schemaVersion !== ROUTE_SCHEMA_VERSION) throw new Error("Invalid logistics schema");
  if (!state.routes || typeof state.routes !== "object") throw new Error("Missing routes");
  for (const route of Object.values(state.routes)) {
    if (!Number.isFinite(route.capacity) || route.capacity < 0) throw new Error("Bad capacity");
    if (!Number.isInteger(route.travelMonths) || route.travelMonths < 1) throw new Error("Bad travel time");
    if (!Number.isFinite(route.risk) || route.risk < 0 || route.risk > 100) throw new Error("Bad risk");
    if (typeof route.active !== "boolean") throw new Error("Bad active flag");
  }
  return true;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function applyDisruption(logistics, routeId, type, months = 2, severity = 30) {
  validateLogisticsState(logistics);
  const next = structuredClone(logistics);
  const route = next.routes[routeId];
  if (!route) throw new Error("Unknown route: " + routeId);
  route.disruption = { type, remainingMonths: months, severity: clamp(severity, 0, 100) };
  route.risk = clamp(route.risk + severity * 0.4, 0, 100);
  route.active = route.risk < 75 && months > 0;
  route.capacity = Math.max(5, Math.floor(route.capacity * (1 - severity / 200)));
  return next;
}

export function clearExpiredDisruptions(logistics) {
  const next = structuredClone(logistics);
  for (const route of Object.values(next.routes)) {
    if (route.disruption) {
      route.disruption.remainingMonths--;
      if (route.disruption.remainingMonths <= 0) {
        route.disruption = null;
        route.risk = clamp(route.risk - 10, 0, 100);
        route.active = route.risk < 70;
        const base = TRADE_CORRIDORS.find(c => c.id === route.id)?.baseCapacity || route.capacity;
        route.capacity = Math.min(base, Math.floor(route.capacity * 1.15) + 5);
      }
    }
  }
  return next;
}

export function processMonthlyLogistics(logistics, kingdomMarkets, month) {
  validateLogisticsState(logistics);
  let next = clearExpiredDisruptions(logistics);
  const movements = [];
  let totalMoved = 0;
  let losses = 0;

  for (const route of Object.values(next.routes)) {
    if (!route.active) continue;
    const fromMarket = kingdomMarkets[route.from];
    const toMarket = kingdomMarkets[route.to];
    if (!fromMarket || !toMarket) continue;

    const stillInTransit = [];
    for (const shipment of route.inTransit) {
      shipment.arrivesInMonths--;
      if (shipment.arrivesInMonths <= 0) {
        const lossRate = route.risk / 400;
        const lost = Math.floor(shipment.quantity * lossRate);
        const arrived = Math.max(0, shipment.quantity - lost);
        if (toMarket.goods[shipment.goodId]) {
          toMarket.goods[shipment.goodId].supply = Math.max(1, toMarket.goods[shipment.goodId].supply + arrived);
        }
        totalMoved += arrived;
        losses += lost;
        movements.push({ routeId: route.id, goodId: shipment.goodId, quantity: arrived, lost, from: shipment.origin, to: shipment.destination, arrived: true });
      } else {
        stillInTransit.push(shipment);
      }
    }
    route.inTransit = stillInTransit;

    const corridor = TRADE_CORRIDORS.find(c => c.id === route.id);
    const biasGoods = corridor?.goodsBias || goodsCatalog.slice(0, 3).map(g => g.id);
    let capacityLeft = route.capacity - route.inTransit.reduce((s, sh) => s + sh.quantity, 0);
    capacityLeft = Math.max(0, Math.floor(capacityLeft * (1 - route.risk / 200)));

    for (const goodId of biasGoods) {
      if (capacityLeft < 5) break;
      const fromGood = fromMarket.goods[goodId];
      const toGood = toMarket.goods[goodId];
      if (!fromGood || !toGood) continue;
      const surplus = fromGood.supply - fromGood.demand;
      const deficit = toGood.demand - toGood.supply;
      if (surplus > 10 && deficit > 5) {
        const qty = Math.min(Math.floor(surplus * 0.3), Math.floor(deficit * 0.4), capacityLeft, 40);
        if (qty >= 5) {
          fromGood.supply = Math.max(1, fromGood.supply - qty);
          route.inTransit.push({
            goodId,
            quantity: qty,
            arrivesInMonths: route.travelMonths,
            origin: route.from,
            destination: route.to
          });
          capacityLeft -= qty;
          totalMoved += qty;
          movements.push({ routeId: route.id, goodId, quantity: qty, from: route.from, to: route.to, departed: true });
        }
      }
    }
    route.monthlyMoved = route.inTransit.reduce((s, sh) => s + sh.quantity, 0);
    route.lastMonth = month;
  }

  next.merchantCaravans.capacityUsed = totalMoved;
  next.merchantCaravans.losses += losses;
  next.merchantCaravans.active = Math.max(1, next.merchantCaravans.active - Math.floor(losses / 50));

  return { logistics: next, movements, totalMoved, losses };
}

export function logisticsSummary(logistics) {
  validateLogisticsState(logistics);
  const active = Object.values(logistics.routes).filter(r => r.active).length;
  const disrupted = Object.values(logistics.routes).filter(r => r.disruption).length;
  const inTransit = Object.values(logistics.routes).reduce((s, r) => s + r.inTransit.length, 0);
  return {
    activeRoutes: active,
    disruptedRoutes: disrupted,
    inTransitShipments: inTransit,
    merchantCaravans: logistics.merchantCaravans.active,
    totalLosses: logistics.merchantCaravans.losses
  };
}
