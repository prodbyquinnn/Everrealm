// Phase 11: shared, validated regional condition vectors.
// Canon-sensitive fields remain generic; no unapproved kingdom lore is authored here.
export const REGION_METRICS = Object.freeze({
  safety: [0, 100, 50],
  prosperity: [0, 100, 50],
  foodSecurity: [0, 100, 50],
  routeRisk: [0, 100, 20],
  unrest: [0, 100, 10],
  manaSaturation: [0, 100, 50],
});
export function createRegionalState(regionId, overrides = {}) {
  if (typeof regionId !== "string" || !regionId.trim()) throw new Error("Region ID is required");
  const metrics = {};
  for (const [key, [, , initial]] of Object.entries(REGION_METRICS)) metrics[key] = initial;
  const state = { schemaVersion: 1, regionId: regionId.trim(), metrics, revision: 0, lastEventId: null };
  return applyRegionalPatch(state, overrides);
}
export function validateRegionalState(region) {
  if (!region || region.schemaVersion !== 1 || typeof region.regionId !== "string" || !region.regionId.trim()) throw new Error("Invalid regional state identity");
  if (!Number.isInteger(region.revision) || region.revision < 0) throw new Error("Invalid regional revision");
  if (!region.metrics || Object.keys(REGION_METRICS).some(key => !Number.isFinite(region.metrics[key]) || region.metrics[key] < REGION_METRICS[key][0] || region.metrics[key] > REGION_METRICS[key][1])) throw new Error("Invalid regional condition vector");
  if (region.lastEventId !== null && typeof region.lastEventId !== "string") throw new Error("Invalid regional event reference");
  return true;
}
export function applyRegionalPatch(region, patch = {}) {
  validateRegionalState(region);
  const next = structuredClone(region);
  for (const [key, value] of Object.entries(patch)) {
    if (!(key in REGION_METRICS)) throw new Error("Unknown regional metric: " + key);
    if (!Number.isFinite(value)) throw new Error("Regional metric must be finite");
    const [min, max] = REGION_METRICS[key];
    next.metrics[key] = Math.max(min, Math.min(max, value));
  }
  if (Object.keys(patch).length) next.revision++;
  validateRegionalState(next);
  return next;
}
export function regionalSnapshot(regions) {
  if (!regions || typeof regions !== "object" || Array.isArray(regions)) throw new Error("Regions must be keyed by stable ID");
  return Object.fromEntries(Object.entries(regions).sort(([a], [b]) => a.localeCompare(b)).map(([id, state]) => {
    validateRegionalState(state);
    if (id !== state.regionId) throw new Error("Regional map key must match region ID");
    return [id, structuredClone(state)];
  }));
}
