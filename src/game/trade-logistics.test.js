// Phase 46 tests: Regional trade routes and logistics expansion
import { createLogisticsState, validateLogisticsState, applyDisruption, processMonthlyLogistics, logisticsSummary, TRADE_CORRIDORS } from "./trade-logistics.js";
import { createLivingLedger } from "./living-ledger.js";

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "Assertion failed");
}

export function runPhase46Tests() {
  const logistics = createLogisticsState();
  validateLogisticsState(logistics);
  assert(Object.keys(logistics.routes).length === TRADE_CORRIDORS.length, "All corridors present");
  assert(logistics.routes["vaeldorn-dravak-road"].capacity > 0, "Capacity set");
  assert(logistics.routes["vaeldorn-dravak-road"].travelMonths >= 1, "Travel time set");

  const disrupted = applyDisruption(logistics, "vaeldorn-dravak-road", "banditry", 3, 60);
  assert(disrupted.routes["vaeldorn-dravak-road"].disruption !== null, "Disruption applied");
  assert(disrupted.routes["vaeldorn-dravak-road"].capacity < logistics.routes["vaeldorn-dravak-road"].capacity, "Capacity reduced by disruption");

  const ledger = createLivingLedger(42);
  ledger.kingdoms.vaeldorn.goods.grain.supply = 200;
  ledger.kingdoms.vaeldorn.goods.grain.demand = 40;
  ledger.kingdoms.dravak.goods.grain.supply = 30;
  ledger.kingdoms.dravak.goods.grain.demand = 120;

  const result = processMonthlyLogistics(disrupted, ledger.kingdoms, 1);
  assert(result.totalMoved >= 0, "Movement non-negative");
  assert(Array.isArray(result.movements), "Movements array");
  validateLogisticsState(result.logistics);

  const summary = logisticsSummary(result.logistics);
  assert(typeof summary.activeRoutes === "number", "Summary has active routes");
  assert(summary.disruptedRoutes >= 0, "Summary disrupted count");

  let aging = disrupted;
  for (let i = 0; i < 5; i++) {
    aging = processMonthlyLogistics(aging, ledger.kingdoms, i + 2).logistics;
  }
  assert(aging.routes["vaeldorn-dravak-road"].disruption === null || aging.routes["vaeldorn-dravak-road"].disruption.remainingMonths <= 0, "Disruption expires");

  console.log("Phase 46 logistics tests passed.");
  return true;
}
