// Phase 50: Rumor and information propagation.
// Rumors originate from actual world events (chronicle or livingLedger events).
// They travel through plausible channels (location proximity, social standing, reputation audiences, trade routes).
// Accuracy varies deterministically by knowledge, distance, and channel quality.
// Distortion is bounded and non-arbitrary: based on event payload summaries and fixed reduction rules.
// No money creation, no rewards, no unapproved features, no AI intervention.
// Does not invent achievements, ranks, or canon.

export function createRumorState() {
  return {
    version: 1,
    activeRumors: [], // {id, originEventId, summary, accuracy, channel, regionId, originMonth, knowledgeGate, status}
    processedEventIds: [],
    lastProcessedMonth: 0,
  };
}

export function ensureRumorState(world) {
  if (!world.rumors || world.rumors.version !== 1) {
    world.rumors = createRumorState();
  }
  return world.rumors;
}

/**
 * Deterministic accuracy reduction based on channel and knowledge.
 * Higher knowledge or better channel preserves more accuracy.
 * Minimum accuracy is 30 to avoid arbitrary nonsense.
 */
function computeAccuracy(baseAccuracy, channel, knowledge, distanceFactor) {
  let accuracy = baseAccuracy;
  if (channel === "direct-witness") accuracy = Math.min(100, accuracy + 10);
  else if (channel === "trade-route") accuracy = Math.max(40, accuracy - 15);
  else if (channel === "social-circle") accuracy = Math.max(35, accuracy - 10);
  else accuracy = Math.max(30, accuracy - 20); // distant or unknown channel

  accuracy -= Math.round(distanceFactor * 5);
  if (knowledge >= 50) accuracy += 5;
  if (knowledge >= 80) accuracy += 5;
  return Math.max(30, Math.min(100, accuracy));
}

/**
 * Create a bounded summary from an event. Uses existing text or constructs from type/payload without inventing details.
 */
function createRumorSummary(event, accuracy) {
  const base = event.text || event.type || "An event occurred";
  if (accuracy >= 85) return base;
  if (accuracy >= 60) return base + " (details may vary)";
  if (accuracy >= 40) return "Word of " + (event.type || "an occurrence") + " has spread";
  return "Unconfirmed reports of activity in the region";
}

/**
 * Generate or update rumors from recent chronicle/events.
 * Only processes events not already used. Bounded to recent items.
 * Channels selected deterministically from player location and social standing.
 */
export function propagateRumors(world, player, currentMonth) {
  const rumors = ensureRumorState(world);
  if (rumors.lastProcessedMonth === currentMonth) return { generated: 0, rumors };

  const chronicle = Array.isArray(world.chronicle) ? world.chronicle : [];
  const ledgerChronicle = world.livingLedger?.chronicle || [];
  const recentEvents = [...chronicle.slice(0, 20), ...ledgerChronicle.slice(0, 10)];

  let generated = 0;
  const knowledge = player.skills?.knowledge || 0;
  const social = ensureSocialStandingSafe(player);
  const hasGuild = !!(player.guild?.organizationId);
  const reputation = player.reputation || 0;

  for (const event of recentEvents) {
    if (!event || !event.id || rumors.processedEventIds.includes(event.id)) continue;

    // Origin only from real events
    const originId = event.id;
    const baseAccuracy = 90;
    // Plausible channels: direct if same region, trade if logistics active, social if standing/guild
    let channel = "distant-report";
    let distanceFactor = 2;
    if (event.regionId && player.kingdomId && event.regionId === player.kingdomId) {
      channel = "direct-witness";
      distanceFactor = 0;
    } else if (hasGuild || social.favors?.length > 0) {
      channel = "social-circle";
      distanceFactor = 1;
    } else if (reputation > 10) {
      channel = "trade-route";
      distanceFactor = 1;
    }

    const accuracy = computeAccuracy(baseAccuracy, channel, knowledge, distanceFactor);
    const summary = createRumorSummary(event, accuracy);

    const rumor = {
      id: "rumor-" + originId + "-" + currentMonth,
      originEventId: originId,
      summary: summary.slice(0, 120),
      accuracy,
      channel,
      regionId: event.regionId || player.kingdomId || "unknown",
      originMonth: currentMonth,
      knowledgeGate: Math.max(0, 40 - Math.floor(accuracy / 5)),
      status: "active",
    };

    rumors.activeRumors.push(rumor);
    rumors.processedEventIds.push(originId);
    generated++;

    if (rumors.activeRumors.length > 24) rumors.activeRumors = rumors.activeRumors.slice(-24);
    if (rumors.processedEventIds.length > 100) rumors.processedEventIds = rumors.processedEventIds.slice(-100);
  }

  // Age and expire old rumors (after 6 months)
  rumors.activeRumors = rumors.activeRumors.filter(r => (currentMonth - r.originMonth) <= 6);
  rumors.lastProcessedMonth = currentMonth;

  return { generated, rumors };
}

function ensureSocialStandingSafe(player) {
  return player.socialStanding || { favors: [], obligations: [] };
}

/**
 * Player can inquire about a rumor if knowledge meets gate.
 * Returns the rumor or a more accurate version; does not grant rewards.
 */
export function inquireRumor(world, player, rumorId) {
  const rumors = ensureRumorState(world);
  const rumor = rumors.activeRumors.find(r => r.id === rumorId && r.status === "active");
  if (!rumor) return { ok: false, message: "No such active rumor." };
  const knowledge = player.skills?.knowledge || 0;
  if (knowledge < rumor.knowledgeGate) {
    return { ok: false, message: "Insufficient knowledge to clarify this rumor." };
  }
  // Slight accuracy boost on inquiry (deterministic, no free info)
  rumor.accuracy = Math.min(100, rumor.accuracy + 5);
  return { ok: true, rumor, message: "You clarified some details of the rumor." };
}
