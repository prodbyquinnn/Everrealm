// Phase 23: deterministic, bounded migration of regional household cohorts.
// Cohorts are aggregate economic populations, not named or canon-authored people.
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const HISTORY_LIMIT = 100;

function regionalAttractiveness(market) {
  const treasury = market.treasury || {};
  const routes = market.routes || {};
  const household = market.householdDemand?.lastSummary || {};
  const affordability = household.budgetCeiling > 0
    ? clamp((household.affordableValue || 0) / household.budgetCeiling, 0, 1)
    : 0.5;
  const workOpenings = clamp((market.mageLabor?.monthlyOpenings || 0) / 10, 0, 1);
  const tradeActivity = clamp((market.npcMarket?.tradeVolume || 0) / 500, 0, 1);
  const safety = 100 - clamp((treasury.stress || 0) * 0.45 + (routes.risk || 0) * 0.55, 0, 100);
  const prosperity = clamp((treasury.confidence || 50) * 0.45 + (100 - (treasury.stress || 0)) * 0.25 + tradeActivity * 30, 0, 100);
  const foodSecurity = affordability * 100;
  const work = workOpenings * 65 + tradeActivity * 35;
  return {
    score: safety * 0.35 + prosperity * 0.2 + foodSecurity * 0.3 + work * 0.15,
    safety,
    prosperity,
    foodSecurity,
    work,
  };
}

export function simulatePopulationMigration(ledger) {
  if (!ledger || !ledger.kingdoms || typeof ledger.kingdoms !== "object") {
    throw new Error("Invalid ledger for population migration.");
  }
  const next = structuredClone(ledger);
  next.migration ||= { version: 1, lastMonth: 0, totalMoved: 0, records: [] };
  const migration = next.migration;
  if (migration.version !== 1 || !Number.isInteger(migration.lastMonth) || !Number.isInteger(migration.totalMoved) || !Array.isArray(migration.records)) {
    throw new Error("Invalid population migration state.");
  }
  const month = Number.isInteger(next.monthsSimulated) ? next.monthsSimulated : 0;
  if (month <= migration.lastMonth) return { ledger: next, records: [], moved: 0 };

  const regions = Object.values(next.kingdoms).map(market => ({
    id: market.kingdomId,
    market,
    ...regionalAttractiveness(market),
  })).sort((a, b) => a.id.localeCompare(b.id));
  // Household cohorts can only move when both ends have an open, traversable
  // regional route. A blockade or severe route risk must not be bypassed by
  // the aggregate migration layer.
  const reachable = regions.filter(region =>
    region.market.routes?.active !== false && (region.market.routes?.risk ?? 0) < 70
  );
  const records = [];
  for (const cohortId of ["modest", "working", "affluent"]) {
    if (reachable.length < 2) break;
    const source = [...reachable].sort((a, b) => a.score - b.score || a.id.localeCompare(b.id))[0];
    const destination = [...reachable].filter(region => region.id !== source.id)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))[0];
    if (!source || !destination || destination.score - source.score < 8) continue;
    const sourceCohort = source.market.householdDemand?.cohorts?.find(item => item.id === cohortId);
    const destinationCohort = destination.market.householdDemand?.cohorts?.find(item => item.id === cohortId);
    if (!sourceCohort || !destinationCohort || sourceCohort.households <= 1) continue;
    const amount = Math.min(Math.max(1, Math.floor(sourceCohort.households * 0.02)), 2, sourceCohort.households - 1);
    sourceCohort.households -= amount;
    destinationCohort.households += amount;
    records.push({
      id: "migration-" + month + "-" + cohortId + "-" + source.id + "-" + destination.id,
      month,
      cohortId,
      households: amount,
      fromRegion: source.id,
      toRegion: destination.id,
      reason: destination.safety > source.safety + 5
        ? "safer conditions"
        : destination.work > source.work + 5
          ? "better work prospects"
          : destination.foodSecurity > source.foodSecurity + 5
            ? "more affordable essentials"
            : "stronger regional conditions",
      sourceScore: Math.round(source.score * 100) / 100,
      destinationScore: Math.round(destination.score * 100) / 100,
    });
  }
  migration.lastMonth = month;
  migration.totalMoved += records.reduce((sum, record) => sum + record.households, 0);
  migration.records = [...migration.records, ...records].slice(-HISTORY_LIMIT);
  return { ledger: next, records, moved: records.reduce((sum, record) => sum + record.households, 0) };
}

export function validatePopulationMigration(migration) {
  if (!migration || migration.version !== 1 || !Number.isInteger(migration.lastMonth) || migration.lastMonth < 0 ||
      !Number.isInteger(migration.totalMoved) || migration.totalMoved < 0 || !Array.isArray(migration.records) ||
      migration.records.length > HISTORY_LIMIT) throw new Error("Invalid population migration ledger.");
  for (const record of migration.records) {
    if (!record || typeof record.id !== "string" || !Number.isInteger(record.month) || record.month < 1 ||
        !["modest", "working", "affluent"].includes(record.cohortId) || !Number.isInteger(record.households) ||
        record.households < 1 || typeof record.fromRegion !== "string" || typeof record.toRegion !== "string" ||
        record.fromRegion === record.toRegion) throw new Error("Invalid population migration record.");
  }
  return true;
}
