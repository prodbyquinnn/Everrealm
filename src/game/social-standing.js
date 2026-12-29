// Phase 49: Guilds, noble houses and social standing expansion.
// Bounded obligations, favors, promises, and privileges based on existing
// guild membership and audience reputation.
// Does not invent ranks, rank promotion, achievements, noble titles,
// or unapproved canon. No money creation.

export const OBLIGATION_TYPES = ["guild-dues", "favor-owed"];

export function createSocialStandingState() {
  return {
    version: 1,
    obligations: [], // {id, type, amount, dueMonth, status}
    favors: [],      // {id, audience, value, status, grantedMonth}
    promises: [],    // {id, note, status}
    privileges: [],  // computed/active non-monetary privileges
  };
}

export function ensureSocialStanding(player) {
  if (!player.socialStanding || player.socialStanding.version !== 1) {
    player.socialStanding = createSocialStandingState();
  }
  return player.socialStanding;
}

/**
 * Record a guild dues obligation using existing membership.
 * Amount is bounded and paid from existing player money only.
 */
export function recordGuildDues(player, amount, dueMonth) {
  const standing = ensureSocialStanding(player);
  const guild = player.guild;
  if (!guild?.organizationId) return { ok: false, message: "No guild membership." };
  const bounded = Math.max(1, Math.min(20, Math.round(amount || 5)));
  const obligation = {
    id: "dues-" + (standing.obligations.length + 1),
    type: "guild-dues",
    amount: bounded,
    dueMonth: dueMonth || 1,
    status: "pending",
    organizationId: guild.organizationId,
  };
  standing.obligations.push(obligation);
  if (standing.obligations.length > 12) standing.obligations = standing.obligations.slice(-12);
  return { ok: true, obligation, message: "Guild dues recorded." };
}

/**
 * Fulfill a pending obligation by transferring existing player money.
 * Does not create money.
 */
export function fulfillObligation(player, obligationId) {
  const standing = ensureSocialStanding(player);
  const obligation = standing.obligations.find(o => o.id === obligationId && o.status === "pending");
  if (!obligation) return { ok: false, message: "No pending obligation." };
  if ((player.money || 0) < obligation.amount) return { ok: false, message: "Insufficient funds for obligation." };
  player.money -= obligation.amount;
  obligation.status = "fulfilled";
  return { ok: true, message: "Obligation fulfilled. " + obligation.amount + " paid from existing funds." };
}

/**
 * Record a favor based on existing audience standing.
 * Favors are non-monetary records.
 */
export function recordFavor(player, audience, value = 1) {
  const standing = ensureSocialStanding(player);
  const favor = {
    id: "favor-" + (standing.favors.length + 1),
    audience: String(audience || "local-residents").slice(0, 32),
    value: Math.max(1, Math.min(5, Math.round(value))),
    status: "available",
    grantedMonth: 0,
  };
  standing.favors.push(favor);
  if (standing.favors.length > 8) standing.favors = standing.favors.slice(-8);
  return { ok: true, favor, message: "Favor recorded." };
}

/**
 * Call a favor for a bounded non-monetary privilege.
 * Requires available favor and sufficient audience standing.
 */
export function callFavor(player, favorId, currentStanding) {
  const standing = ensureSocialStanding(player);
  const favor = standing.favors.find(f => f.id === favorId && f.status === "available");
  if (!favor) return { ok: false, message: "No available favor." };
  const audienceStanding = currentStanding?.byAudience?.[favor.audience] || 50;
  if (audienceStanding < 60) return { ok: false, message: "Insufficient standing with " + favor.audience + " to call favor." };
  favor.status = "called";
  const privilege = {
    id: "priv-" + favor.id,
    type: "audience-ease",
    audience: favor.audience,
    expiresMonth: (favor.grantedMonth || 0) + 2,
  };
  standing.privileges.push(privilege);
  if (standing.privileges.length > 6) standing.privileges = standing.privileges.slice(-6);
  return { ok: true, privilege, message: "Favor called. Temporary ease with " + favor.audience + "." };
}

/**
 * Monthly processing: mark overdue obligations, expire privileges.
 * Deterministic, no money creation.
 */
export function applyMonthlySocialStanding(player, currentMonth) {
  const standing = ensureSocialStanding(player);
  let overdue = 0;
  for (const ob of standing.obligations) {
    if (ob.status === "pending" && currentMonth > ob.dueMonth) {
      ob.status = "overdue";
      overdue++;
    }
  }
  standing.privileges = standing.privileges.filter(p => !p.expiresMonth || currentMonth <= p.expiresMonth);
  return { standing, overdue };
}
