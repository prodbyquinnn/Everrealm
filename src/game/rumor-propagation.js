// Phase 50: Rumor propagation.
// Deterministic, bounded rumor records that spread from existing world events
// and social/reputation evidence. Effects are temporary, non-monetary reputation
// deltas or information flags only. No money creation, no rewards, no unapproved
// canon, no rank promotion, no achievements.
// Preserves age-zero reincarnation, monthly progression, 12 kingdoms / 46 cities.

export const RUMOR_TOPICS = [
  "trade-disruption",
  "guild-activity",
  "local-unrest",
  "scholarly-discovery",
  "merchant-opportunity",
];

export const RUMOR_MAX_STRENGTH = 5;
export const RUMOR_HISTORY_CAP = 16;
export const RUMOR_EXPIRY_MONTHS = 3;

export function createRumorState() {
  return {
    version: 1,
    active: [], // {id, topic, strength, originKingdomId, audiences, startMonth, lastPropagated}
    history: [],
  };
}

export function ensureRumorState(playerOrWorld) {
  const target = playerOrWorld.rumors ? playerOrWorld : (playerOrWorld.player || playerOrWorld);
  if (!target.rumors || target.rumors.version !== 1) {
    target.rumors = createRumorState();
  }
  return target.rumors;
}

function clampStrength(n) {
  return Math.max(1, Math.min(RUMOR_MAX_STRENGTH, Math.round(n || 1)));
}

/**
 * Seed a rumor from an existing event or evidence. Deterministic ID.
 * Does not create money or rewards.
 */
export function seedRumor(state, { topic, strength = 2, originKingdomId = "vaeldorn", audiences = ["local-residents"], startMonth = 0, source = "event" }) {
  const next = structuredClone(state || createRumorState());
  if (!RUMOR_TOPICS.includes(topic)) return { state: next, ok: false, message: "Unknown rumor topic." };
  const rumor = {
    id: "rumor-" + topic + "-" + (next.active.length + next.history.length + 1),
    topic,
    strength: clampStrength(strength),
    originKingdomId: String(originKingdomId || "vaeldorn").slice(0, 32),
    audiences: Array.isArray(audiences) ? audiences.slice(0, 4) : ["local-residents"],
    startMonth: Number.isFinite(startMonth) ? startMonth : 0,
    lastPropagated: startMonth,
    source: String(source).slice(0, 32),
  };
  next.active.push(rumor);
  if (next.active.length > 8) next.active = next.active.slice(-8);
  return { state: next, ok: true, rumor, message: "Rumor seeded." };
}

/**
 * Monthly propagation: reduce strength, spread to same-kingdom audiences,
 * expire old rumors, record history. Deterministic, no random, no money.
 * Returns reputation evidence deltas for optional application.
 */
export function applyMonthlyRumorPropagation(state, currentMonth, kingdoms = []) {
  const next = structuredClone(state || createRumorState());
  const evidence = [];
  const expired = [];

  for (const rumor of [...next.active]) {
    const age = currentMonth - rumor.startMonth;
    if (age >= RUMOR_EXPIRY_MONTHS) {
      expired.push(rumor.id);
      next.history.push({ ...rumor, expiredMonth: currentMonth });
      continue;
    }
    // Deterministic decay
    rumor.strength = Math.max(1, rumor.strength - 1);
    rumor.lastPropagated = currentMonth;
    // Bounded effect: small negative or positive delta based on topic, same kingdom only
    if (rumor.strength >= 2 && kingdoms.includes(rumor.originKingdomId)) {
      for (const aud of rumor.audiences) {
        const delta = rumor.topic === "trade-disruption" || rumor.topic === "local-unrest" ? -1 : 1;
        evidence.push({
          audience: aud,
          delta,
          source: "rumor-" + rumor.topic,
          day: currentMonth * 30,
          note: "Rumor propagation: " + rumor.topic,
        });
      }
    }
  }
  next.active = next.active.filter(r => !expired.includes(r.id));
  if (next.history.length > RUMOR_HISTORY_CAP) next.history = next.history.slice(-RUMOR_HISTORY_CAP);
  return { state: next, evidence, expiredCount: expired.length };
}

export function getActiveRumors(state) {
  return (state?.active || []).map(r => ({ topic: r.topic, strength: r.strength, origin: r.originKingdomId }));
}
