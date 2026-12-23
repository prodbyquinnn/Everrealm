// Phase 46: Regional trade routes and logistics expansion.
// Bounded capacity, travel time, risk, disruptions, and merchant goods movement.
// Conserves goods except explicit risk losses. Does not invent money or bypass validation.

import { kingdomCatalog } from "./living-ledger.js";

const BASE_CAPACITY = 180;
const BASE_RISK = 8;
const MAX_IN_TRANSIT = 48;

function pairId(a, b) {
  return [a, b].sort().join("--");
}

function hash(text) {
  let value = 0;
  for (const char of text) value = (value * 33 + char.charCodeAt(0)) >>> 0;
  return value;
}

export function buildRouteCatalog() {
  const ids = kingdomCatalog.map(k => k.id);
  const routes = [];
  const seen = new Set();
  // Cycle of adjacent kingdoms plus a few cross-links for connectivity
  for (let i = 0; i < ids.length; i++) {
    const from = ids[i];
    const to = ids[(i + 1) % ids.length];
    const id = pairId(from, to);
    if (!seen.has(id)) {
      seen.add(id);
      routes.push({
        id,
        from,
        to,
        mode: "road",
        capacity: BASE_CAPACITY,
        baseTravelMonths: 1,
        baseRisk: BASE_RISK
      });
    }
  }
  // A few longer sea-style links
  for (let i = 0; i < ids.length; i += 3) {
    const from = ids[i];
    const to = ids[(i + 5) % ids.length];
    const id = pairId(from, to);
    if (!seen.has(id)) {
      seen.add(id);
      routes.push({
        id,
        from,
        to,
        mode: "sea",
        capacity: BASE_CAPACITY + 40,
        baseTravelMonths: 1,
        baseRisk: BASE_RISK + 4
      });
    }
  }
  return routes;
}

export function createTradeRoutes() {
  const catalog = buildRouteCatalog();
  return {
    version: 1,
    routes: catalog.map(route => ({
      ...route,
      currentRisk: route.baseRisk,
      disrupted: false,
      disruptionMonths: 0,
      inTransit: [],
      lastMoved: 0,
      lastLost: 0
    }))
  };
}

export function ensureTradeRoutes(world) {
  if (!world.tradeRoutes || world.tradeRoutes.version !== 1) {
    world.tradeRoutes = createTradeRoutes();
  }
  return world.tradeRoutes;
}

function marketFor(ledger, kingdomId) {
  return ledger?.kingdoms?.[kingdomId] || null;
}

function totalSupply(market, goodId) {
  return market?.goods?.[goodId]?.supply || 0;
}

function setSupply(market, goodId, value) {
  if (market?.goods?.[goodId]) market.goods[goodId].supply = Math.max(1, value);
}

export function applyMonthlyLogistics(world, ledger) {
  const trade = ensureTradeRoutes(world);
  const events = [];
  let totalMoved = 0;
  let totalLost = 0;

  for (const route of trade.routes) {
    // Age and arrive existing transit
    const arriving = [];
    const remaining = [];
    for (const shipment of route.inTransit) {
      shipment.remainingMonths -= 1;
      if (shipment.remainingMonths <= 0) arriving.push(shipment);
      else remaining.push(shipment);
    }
    route.inTransit = remaining;

    for (const shipment of arriving) {
      const dest = marketFor(ledger, shipment.destination);
      if (dest) {
        const lossRate = Math.min(0.35, (route.currentRisk + (route.disrupted ? 25 : 0)) / 200);
        const lost = Math.floor(shipment.quantity * lossRate);
        const arrived = shipment.quantity - lost;
        setSupply(dest, shipment.goodId, totalSupply(dest, shipment.goodId) + arrived);
        totalLost += lost;
        totalMoved += arrived;
        route.lastLost = (route.lastLost || 0) + lost;
        route.lastMoved = (route.lastMoved || 0) + arrived;
        if (arrived > 0) {
          events.push({
            routeId: route.id,
            type: "arrival",
            goodId: shipment.goodId,
            quantity: arrived,
            lost,
            destination: shipment.destination
          });
        }
      }
    }

    // Update risk from endpoint markets
    const fromMarket = marketFor(ledger, route.from);
    const toMarket = marketFor(ledger, route.to);
    const fromRisk = fromMarket?.routes?.risk || 0;
    const toRisk = toMarket?.routes?.risk || 0;
    route.currentRisk = Math.round((route.baseRisk + fromRisk * 0.4 + toRisk * 0.4) * 10) / 10;
    if (fromMarket?.routes?.active === false || toMarket?.routes?.active === false) {
      route.disrupted = true;
      route.disruptionMonths = Math.max(route.disruptionMonths, 1);
    }
    if (route.disruptionMonths > 0) {
      route.disrupted = true;
      route.disruptionMonths -= 1;
    } else {
      route.disrupted = false;
    }

    // Dispatch new shipments if capacity available and not heavily disrupted
    if (route.disrupted && route.currentRisk > 60) continue;
    const capacityLeft = route.capacity - route.inTransit.reduce((sum, s) => sum + s.quantity, 0);
    if (capacityLeft < 20) continue;

    const goods = fromMarket?.goods ? Object.keys(fromMarket.goods) : [];
    if (!goods.length || !toMarket) continue;

    // Prefer goods with relative surplus
    const candidates = goods
      .map(goodId => {
        const fromSupply = totalSupply(fromMarket, goodId);
        const toSupply = totalSupply(toMarket, goodId);
        const surplus = fromSupply - toSupply;
        return { goodId, surplus, fromSupply };
      })
      .filter(item => item.surplus > 40 && item.fromSupply > 60)
      .sort((a, b) => b.surplus - a.surplus);

    let remainingCapacity = Math.floor(capacityLeft * (1 - Math.min(0.5, route.currentRisk / 200)));
    for (const candidate of candidates.slice(0, 3)) {
      if (remainingCapacity < 15) break;
      const quantity = Math.min(remainingCapacity, Math.floor(candidate.surplus * 0.35), 80);
      if (quantity < 10) continue;
      setSupply(fromMarket, candidate.goodId, totalSupply(fromMarket, candidate.goodId) - quantity);
      route.inTransit.push({
        goodId: candidate.goodId,
        quantity,
        remainingMonths: route.baseTravelMonths,
        origin: route.from,
        destination: route.to
      });
      if (route.inTransit.length > MAX_IN_TRANSIT) route.inTransit = route.inTransit.slice(-MAX_IN_TRANSIT);
      remainingCapacity -= quantity;
      totalMoved += quantity;
      events.push({
        routeId: route.id,
        type: "dispatch",
        goodId: candidate.goodId,
        quantity,
        origin: route.from,
        destination: route.to
      });
    }
  }

  return { tradeRoutes: trade, events, totalMoved, totalLost };
}
