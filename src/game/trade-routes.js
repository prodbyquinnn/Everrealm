// Phase 46: Regional trade routes and logistics expansion.
// Route capacity, travel time, risk, disruptions, and merchant logistics
// affect goods movement between kingdom markets. Conserves supply.
// Does not invent cities, kingdoms, or unapproved borders.

// Uses Living Ledger kingdom ids only (three canon anchors + nine pending placeholders).
// Does not invent approved names for pending kingdoms or forbidden borders.

export const ROUTE_CAPACITY_MIN = 1;
export const ROUTE_CAPACITY_MAX = 80;
export const ROUTE_RISK_MIN = 0;
export const ROUTE_RISK_MAX = 100;
export const SHIPMENT_UNITS_CAP = 12;
export const DISRUPTION_THRESHOLD = 70;

/** Ledger-facing kingdom ids for market logistics (matches living-ledger kingdomCatalog). */
export const LEDGER_KINGDOM_IDS = [
  "vaeldorn",
  "dravak",
  "noxhaven",
  "kingdom-04",
  "kingdom-05",
  "kingdom-06",
  "kingdom-07",
  "kingdom-08",
  "kingdom-09",
  "kingdom-10",
  "kingdom-11",
  "kingdom-12",
];

/**
 * Inter-kingdom corridors for goods logistics.
 * Canon anchors use explicit links consistent with travel constraints:
 * - Vaeldorn–Dravak road (via intermediate highlands; market-level edge)
 * - Vaeldorn–Noxhaven treated as longer road+sea chain; direct logistics edge is sea-risk
 * - Noxhaven–Dravak is not a short land link
 * Pending kingdoms form a bounded road ring so logistics is testable without naming them.
 */
export function buildCanonicalCorridors() {
  const corridors = [];
  const add = (a, b, mode, capacity, minutes, risk) => {
    const key = [a, b].sort().join(":");
    if (corridors.some((c) => c.id === key)) return;
    corridors.push({
      id: key,
      fromKingdom: a,
      toKingdom: b,
      mode,
      baseCapacity: capacity,
      baseMinutes: minutes,
      baseRisk: risk,
    });
  };
  // Canon-anchor logistics (bounded, no forbidden Ashenmere-Vaeldorn edge)
  add("vaeldorn", "dravak", "road", 28, 220, 18);
  add("vaeldorn", "noxhaven", "sea", 32, 320, 28);
  add("dravak", "noxhaven", "road", 20, 400, 35);
  // Pending kingdoms: simple road ring + spoke to nearest canon for connectivity
  const pending = LEDGER_KINGDOM_IDS.filter((id) => id.startsWith("kingdom-"));
  for (let i = 0; i < pending.length; i++) {
    const a = pending[i];
    const b = pending[(i + 1) % pending.length];
    add(a, b, "road", 18, 200, 20);
  }
  add("vaeldorn", "kingdom-04", "road", 22, 180, 16);
  add("dravak", "kingdom-05", "road", 22, 180, 16);
  add("noxhaven", "kingdom-06", "sea", 24, 260, 24);
  return corridors.sort((a, b) => a.id.localeCompare(b.id));
}

export const CANONICAL_CORRIDORS = buildCanonicalCorridors();

export function createCorridorState(corridor) {
  return {
    id: corridor.id,
    fromKingdom: corridor.fromKingdom,
    toKingdom: corridor.toKingdom,
    mode: corridor.mode,
    capacity: corridor.baseCapacity,
    usedCapacity: 0,
    minutes: corridor.baseMinutes,
    risk: corridor.baseRisk,
    active: true,
    disruptedUntilMonth: null,
    lastShipments: [],
  };
}

export function createRoutesState() {
  return {
    risk: 0,
    active: true,
    corridors: Object.fromEntries(
      CANONICAL_CORRIDORS.map((c) => [c.id, createCorridorState(c)])
    ),
    logistics: {
      version: 1,
      lastMonth: 0,
      totalShipped: 0,
      totalLost: 0,
      shipments: [],
    },
  };
}

export function ensureRoutesState(routes) {
  if (!routes || typeof routes !== "object") return createRoutesState();
  const next = {
    risk: Number.isFinite(routes.risk) ? Math.max(ROUTE_RISK_MIN, Math.min(ROUTE_RISK_MAX, routes.risk)) : 0,
    active: routes.active !== false,
    corridors: {},
    logistics: {
      version: 1,
      lastMonth: Number.isInteger(routes.logistics?.lastMonth) ? routes.logistics.lastMonth : 0,
      totalShipped: Number.isFinite(routes.logistics?.totalShipped) ? Math.max(0, routes.logistics.totalShipped) : 0,
      totalLost: Number.isFinite(routes.logistics?.totalLost) ? Math.max(0, routes.logistics.totalLost) : 0,
      shipments: Array.isArray(routes.logistics?.shipments) ? routes.logistics.shipments.slice(-48) : [],
    },
  };
  for (const corridor of CANONICAL_CORRIDORS) {
    const existing = routes.corridors?.[corridor.id];
    if (existing && existing.id === corridor.id) {
      next.corridors[corridor.id] = {
        id: corridor.id,
        fromKingdom: corridor.fromKingdom,
        toKingdom: corridor.toKingdom,
        mode: corridor.mode,
        capacity: clamp(Number(existing.capacity) || corridor.baseCapacity, ROUTE_CAPACITY_MIN, ROUTE_CAPACITY_MAX),
        usedCapacity: Math.max(0, Number(existing.usedCapacity) || 0),
        minutes: Math.max(30, Number(existing.minutes) || corridor.baseMinutes),
        risk: clamp(Number(existing.risk) || corridor.baseRisk, ROUTE_RISK_MIN, ROUTE_RISK_MAX),
        active: existing.active !== false,
        disruptedUntilMonth: Number.isInteger(existing.disruptedUntilMonth) ? existing.disruptedUntilMonth : null,
        lastShipments: Array.isArray(existing.lastShipments) ? existing.lastShipments.slice(-12) : [],
      };
    } else {
      next.corridors[corridor.id] = createCorridorState(corridor);
    }
  }
  next.active = next.risk < DISRUPTION_THRESHOLD;
  return next;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Effective capacity after risk and disruption. */
export function effectiveCapacity(corridorState) {
  if (!corridorState || corridorState.active === false) return 0;
  const riskPenalty = corridorState.risk >= DISRUPTION_THRESHOLD ? 0 : 1 - corridorState.risk / 200;
  return Math.max(0, Math.floor(corridorState.capacity * riskPenalty));
}

/** Apply a bounded disruption to a corridor (e.g. from shock or outbreak). */
export function disruptCorridor(corridorState, severity = 20, untilMonth = null) {
  if (!corridorState) return null;
  const next = structuredClone(corridorState);
  next.risk = clamp(next.risk + Math.max(0, severity), ROUTE_RISK_MIN, ROUTE_RISK_MAX);
  next.active = next.risk < DISRUPTION_THRESHOLD;
  if (untilMonth != null && Number.isInteger(untilMonth)) {
    next.disruptedUntilMonth = untilMonth;
  }
  if (next.risk >= DISRUPTION_THRESHOLD) {
    next.usedCapacity = 0;
  }
  return next;
}

/** Recover corridor risk slightly each month when not under active shock. */
export function recoverCorridor(corridorState, month) {
  if (!corridorState) return null;
  const next = structuredClone(corridorState);
  if (next.disruptedUntilMonth != null && Number.isInteger(month) && month >= next.disruptedUntilMonth) {
    next.disruptedUntilMonth = null;
  }
  if (next.disruptedUntilMonth == null) {
    next.risk = Math.max(ROUTE_RISK_MIN, next.risk - 2);
  }
  next.active = next.risk < DISRUPTION_THRESHOLD;
  next.usedCapacity = 0;
  return next;
}

/**
 * Pure merchant shipment between two kingdom markets along a corridor.
 * Moves units of a good from surplus market to deficit market within capacity.
 * Conserves total supply across both markets (loss only from high-risk routes).
 */
export function shipGoods(fromMarket, toMarket, corridorState, goodId, requestedUnits) {
  if (!fromMarket?.goods?.[goodId] || !toMarket?.goods?.[goodId] || !corridorState) {
    return { ok: false, message: "Invalid shipment inputs.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }
  if (!Number.isInteger(requestedUnits) || requestedUnits < 1) {
    return { ok: false, message: "Shipment quantity must be a positive integer.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }
  const cap = effectiveCapacity(corridorState);
  if (cap < 1) {
    return { ok: false, message: "Route has no effective capacity.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }
  const remaining = Math.max(0, cap - (corridorState.usedCapacity || 0));
  if (remaining < 1) {
    return { ok: false, message: "Route capacity exhausted this period.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }

  const fromSupply = fromMarket.goods[goodId].supply;
  const toSupply = toMarket.goods[goodId].supply;
  // Only ship when origin has clear surplus relative to destination.
  if (fromSupply <= toSupply + 2) {
    return { ok: false, message: "No surplus to ship.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }

  const maxShip = Math.min(
    SHIPMENT_UNITS_CAP,
    remaining,
    Math.floor((fromSupply - toSupply) / 2),
    requestedUnits,
    Math.max(0, Math.floor(fromSupply - 1))
  );
  if (maxShip < 1) {
    return { ok: false, message: "Shipment too small after bounds.", fromMarket, toMarket, corridorState, shipped: 0, lost: 0 };
  }

  // Risk can cause bounded loss (does not mint; reduces total supply slightly).
  const lossRate = corridorState.risk >= 50 ? Math.min(0.15, corridorState.risk / 500) : 0;
  const lost = Math.floor(maxShip * lossRate);
  const delivered = maxShip - lost;

  const nextFrom = structuredClone(fromMarket);
  const nextTo = structuredClone(toMarket);
  const nextCorridor = structuredClone(corridorState);

  nextFrom.goods[goodId].supply = Math.max(1, nextFrom.goods[goodId].supply - maxShip);
  nextTo.goods[goodId].supply = Math.max(1, nextTo.goods[goodId].supply + delivered);
  nextCorridor.usedCapacity = (nextCorridor.usedCapacity || 0) + maxShip;
  nextCorridor.lastShipments = [
    ...(nextCorridor.lastShipments || []),
    {
      goodId,
      units: maxShip,
      delivered,
      lost,
      month: fromMarket.month ?? 0,
    },
  ].slice(-12);

  return {
    ok: true,
    message: `Shipped ${maxShip} ${goodId} (${delivered} delivered, ${lost} lost).`,
    fromMarket: nextFrom,
    toMarket: nextTo,
    corridorState: nextCorridor,
    shipped: maxShip,
    delivered,
    lost,
  };
}

/**
 * Run one month of inter-kingdom merchant logistics for the full ledger.
 * Deterministic, capacity-bounded, conserves goods except bounded risk loss.
 */
export function simulateTradeLogistics(ledger, month) {
  if (!ledger?.kingdoms) throw new Error("Invalid ledger for trade logistics.");
  const next = structuredClone(ledger);
  const goodsPriority = ["grain", "timber", "iron-ore", "cloth", "fish", "tea"];
  let totalShipped = 0;
  let totalLost = 0;
  const shipmentLog = [];

  for (const corridor of CANONICAL_CORRIDORS) {
    // Prefer the first market listed as "from" for surplus evaluation; try both directions.
    const pairs = [
      [corridor.fromKingdom, corridor.toKingdom],
      [corridor.toKingdom, corridor.fromKingdom],
    ];
    for (const [fromId, toId] of pairs) {
      const fromMarket = next.kingdoms[fromId];
      const toMarket = next.kingdoms[toId];
      if (!fromMarket || !toMarket) continue;

      // Ensure routes state on each market (backward compatible expansion).
      fromMarket.routes = ensureRoutesState(fromMarket.routes);
      toMarket.routes = ensureRoutesState(toMarket.routes);

      let corridorState = fromMarket.routes.corridors[corridor.id];
      if (!corridorState) {
        corridorState = createCorridorState(corridor);
        fromMarket.routes.corridors[corridor.id] = corridorState;
      }
      // Sync disruption from kingdom-level route risk.
      if (fromMarket.routes.risk >= DISRUPTION_THRESHOLD || fromMarket.routes.active === false) {
        corridorState = disruptCorridor(corridorState, 10);
      }
      if (toMarket.routes.risk >= DISRUPTION_THRESHOLD || toMarket.routes.active === false) {
        corridorState = disruptCorridor(corridorState, 10);
      }

      for (const goodId of goodsPriority) {
        if (!fromMarket.goods[goodId] || !toMarket.goods[goodId]) continue;
        const result = shipGoods(fromMarket, toMarket, corridorState, goodId, 6);
        if (result.ok) {
          next.kingdoms[fromId] = result.fromMarket;
          next.kingdoms[toId] = result.toMarket;
          corridorState = result.corridorState;
          next.kingdoms[fromId].routes.corridors[corridor.id] = corridorState;
          // Mirror corridor status on the destination market for visibility.
          next.kingdoms[toId].routes = ensureRoutesState(next.kingdoms[toId].routes);
          next.kingdoms[toId].routes.corridors[corridor.id] = structuredClone(corridorState);
          totalShipped += result.shipped;
          totalLost += result.lost;
          shipmentLog.push({
            corridorId: corridor.id,
            from: fromId,
            to: toId,
            goodId,
            shipped: result.shipped,
            delivered: result.delivered,
            lost: result.lost,
            month,
          });
          // One successful shipment direction per corridor per month keeps cost bounded.
          break;
        }
      }
      if (shipmentLog.some((s) => s.corridorId === corridor.id && s.month === month)) break;
    }
  }

  // Recover corridors and update aggregate risk after logistics.
  for (const kingdomId of Object.keys(next.kingdoms)) {
    const market = next.kingdoms[kingdomId];
    market.routes = ensureRoutesState(market.routes);
    for (const id of Object.keys(market.routes.corridors)) {
      market.routes.corridors[id] = recoverCorridor(market.routes.corridors[id], month);
    }
    // Aggregate corridor risk into kingdom route risk (max, not inventing stress).
    const risks = Object.values(market.routes.corridors).map((c) => c.risk);
    if (risks.length) {
      market.routes.risk = Math.max(market.routes.risk, Math.min(ROUTE_RISK_MAX, Math.round(risks.reduce((a, b) => a + b, 0) / risks.length)));
    }
    market.routes.active = market.routes.risk < DISRUPTION_THRESHOLD;
    market.routes.logistics = {
      version: 1,
      lastMonth: month,
      totalShipped: (market.routes.logistics?.totalShipped || 0) + totalShipped,
      totalLost: (market.routes.logistics?.totalLost || 0) + totalLost,
      shipments: [...(market.routes.logistics?.shipments || []), ...shipmentLog.filter((s) => s.from === kingdomId || s.to === kingdomId)].slice(-48),
    };
  }

  return { ledger: next, totalShipped, totalLost, shipments: shipmentLog };
}

export function validateTradeRoutesCanon() {
  if (LEDGER_KINGDOM_IDS.length !== 12) throw new Error("trade routes require 12 ledger kingdoms");
  const corridors = buildCanonicalCorridors();
  if (corridors.length < 10) throw new Error("expected logistics corridors");
  for (const c of corridors) {
    if (!LEDGER_KINGDOM_IDS.includes(c.fromKingdom)) throw new Error("bad from " + c.fromKingdom);
    if (!LEDGER_KINGDOM_IDS.includes(c.toKingdom)) throw new Error("bad to " + c.toKingdom);
    if (!["road", "sea"].includes(c.mode)) throw new Error("bad mode");
  }
  // Canon anchors remain linked.
  const vd = corridors.find((c) => c.id === "dravak:vaeldorn" || c.id === "vaeldorn:dravak");
  if (!vd) throw new Error("missing Vaeldorn-Dravak corridor");
  const vn = corridors.find((c) => c.id.includes("noxhaven") && c.id.includes("vaeldorn"));
  if (!vn || vn.mode !== "sea") throw new Error("Vaeldorn-Noxhaven should be sea-risk logistics");
  // No invented Ashenmere or Marrowfen market ids in ledger corridors.
  for (const c of corridors) {
    if (c.fromKingdom === "ashenmere" || c.toKingdom === "ashenmere") throw new Error("Ashenmere must not appear in ledger corridors");
    if (c.fromKingdom === "marrowfen" || c.toKingdom === "marrowfen") throw new Error("Marrowfen is not a ledger market id");
  }
  return true;
}


/** Compatibility: world-level trade route bag used by engine wiring. */
export function createTradeRoutes() {
  return {
    version: 1,
    routes: CANONICAL_CORRIDORS.map((c) => ({
      id: c.id,
      from: c.fromKingdom,
      to: c.toKingdom,
      mode: c.mode,
      capacity: c.baseCapacity,
      baseTravelMonths: Math.max(1, Math.round(c.baseMinutes / 180)),
      baseRisk: c.baseRisk,
      currentRisk: c.baseRisk,
      disrupted: false,
      disruptionMonths: 0,
      inTransit: [],
      lastMoved: 0,
      lastLost: 0,
    })),
  };
}

export function ensureTradeRoutes(world) {
  if (!world || typeof world !== "object") return createTradeRoutes();
  if (!world.tradeRoutes || world.tradeRoutes.version !== 1) {
    world.tradeRoutes = createTradeRoutes();
  }
  return world.tradeRoutes;
}

/**
 * Monthly logistics entry used by engine.js.
 * Mutates the living ledger in place so shipments persist.
 * Also keeps world.tradeRoutes risk flags in sync.
 */
export function applyMonthlyLogistics(world, ledger) {
  const trade = ensureTradeRoutes(world);
  const month = ledger?.monthsSimulated ?? 0;
  const result = simulateTradeLogistics(ledger || { kingdoms: {} }, month);
  // Persist mutated markets back onto the caller's ledger object.
  if (ledger && result.ledger?.kingdoms) {
    for (const [id, market] of Object.entries(result.ledger.kingdoms)) {
      ledger.kingdoms[id] = market;
    }
    if (result.ledger.monthsSimulated != null) ledger.monthsSimulated = result.ledger.monthsSimulated;
  }
  const totalMoved = result.totalShipped || 0;
  const totalLost = result.totalLost || 0;
  for (const route of trade.routes) {
    const fromMarket = ledger?.kingdoms?.[route.from];
    const toMarket = ledger?.kingdoms?.[route.to];
    const fromRisk = fromMarket?.routes?.risk || 0;
    const toRisk = toMarket?.routes?.risk || 0;
    route.currentRisk = Math.round((route.baseRisk + fromRisk * 0.4 + toRisk * 0.4) * 10) / 10;
    route.disrupted = fromMarket?.routes?.active === false || toMarket?.routes?.active === false || route.currentRisk >= DISRUPTION_THRESHOLD;
    route.lastMoved = (route.lastMoved || 0) + totalMoved;
    route.lastLost = (route.lastLost || 0) + totalLost;
  }
  if (world) world.tradeRoutes = trade;
  return {
    tradeRoutes: trade,
    events: result.shipments || [],
    totalMoved,
    totalLost,
    ledger,
  };
}
