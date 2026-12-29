// Phase 48: Reputation by audience and faction.
// Separate audience/faction reputation with evidence-based changes,
// thresholds, and deterministic decay/repair.
// Does not invent achievements, guild rank promotion, or new canon titles.
// Changes only from explicit recorded events or approved action tags.

export const AUDIENCES = ["local-residents", "merchants", "city-watch", "scholars"];

export const REPUTATION_MIN = 0;
export const REPUTATION_MAX = 100;
export const NEUTRAL = 50;
export const DECAY_TOWARD_NEUTRAL = 1; // monthly points toward 50 if no recent evidence

export function createReputationAudiencesState() {
  return {
    version: 1,
    byAudience: Object.fromEntries(AUDIENCES.map(a => [a, NEUTRAL])),
    evidence: [], // bounded recent evidence records
    lastMonth: 0,
  };
}

export function ensureReputationAudiences(playerOrWorld) {
  const target = playerOrWorld.reputationAudiences ? playerOrWorld : (playerOrWorld.player || playerOrWorld);
  if (!target.reputationAudiences || target.reputationAudiences.version !== 1) {
    target.reputationAudiences = createReputationAudiencesState();
  }
  return target.reputationAudiences;
}

function clampRep(n) {
  return Math.max(REPUTATION_MIN, Math.min(REPUTATION_MAX, Math.round(n)));
}

/**
 * Apply evidence-based reputation change to one or more audiences.
 * evidence: { audience, delta, source, day, note }
 * Multiple audiences can be updated in one call via array.
 */
export function applyReputationEvidence(state, evidences) {
  const next = structuredClone(state || createReputationAudiencesState());
  const list = Array.isArray(evidences) ? evidences : [evidences];
  for (const ev of list) {
    if (!ev || !AUDIENCES.includes(ev.audience) || !Number.isFinite(ev.delta)) continue;
    next.byAudience[ev.audience] = clampRep(next.byAudience[ev.audience] + ev.delta);
    next.evidence.push({
      audience: ev.audience,
      delta: ev.delta,
      source: String(ev.source || "action").slice(0, 64),
      day: Number.isFinite(ev.day) ? ev.day : 0,
      note: String(ev.note || "").slice(0, 120),
    });
  }
  // Bound evidence history
  if (next.evidence.length > 48) next.evidence = next.evidence.slice(-48);
  return next;
}

/**
 * Monthly decay/repair: move each audience 1 point toward neutral if no strong recent evidence.
 * Deterministic, no random.
 */
export function applyMonthlyReputationDecay(state, currentMonth) {
  const next = structuredClone(state || createReputationAudiencesState());
  if (next.lastMonth === currentMonth) return next;
  for (const aud of AUDIENCES) {
    const current = next.byAudience[aud];
    if (current > NEUTRAL) next.byAudience[aud] = Math.max(NEUTRAL, current - DECAY_TOWARD_NEUTRAL);
    else if (current < NEUTRAL) next.byAudience[aud] = Math.min(NEUTRAL, current + DECAY_TOWARD_NEUTRAL);
  }
  next.lastMonth = currentMonth;
  return next;
}

/**
 * Threshold helpers for gameplay effects (non-monetary, bounded).
 */
export function audienceStanding(rep) {
  if (rep >= 80) return "respected";
  if (rep >= 65) return "trusted";
  if (rep >= 40) return "neutral";
  if (rep >= 25) return "distrusted";
  return "unwelcome";
}

export function getAudienceEffect(repState, audience) {
  const rep = repState?.byAudience?.[audience] ?? NEUTRAL;
  const standing = audienceStanding(rep);
  // Bounded non-money effects only
  if (audience === "merchants" && standing === "respected") return { tradeDiscount: 0.02 };
  if (audience === "city-watch" && standing === "unwelcome") return { travelRisk: 2 };
  if (audience === "local-residents" && standing === "trusted") return { socialEase: true };
  return {};
}
