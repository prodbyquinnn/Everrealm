// Rank examinations. Progression is earned, not granted.

import { MAGIC_RANKS, rankIndex } from "./magic.js";

export function examineRank(magic, requestedRank, evidence = {}) {
  const next = MAGIC_RANKS[rankIndex(magic.rank) + 1];
  if (!next) return { ok: false, message: "Already at SS." };
  if (requestedRank !== next) return { ok: false, message: "You may only sit the next rank: " + next + "." };
  const requiredControl = (rankIndex(next) + 1) * 8;
  const requiredSpells = rankIndex(next);
  if ((magic.control || 0) < requiredControl) return { ok: false, message: "Control too low for " + next + "." };
  if ((magic.knownSpells || []).length < requiredSpells) return { ok: false, message: "Learn more spells before " + next + "." };
  if (next === "SS" && (!evidence.createdSpell || !evidence.researchComplete)) {
    return { ok: false, message: "SS requires a completed research project and a created spell." };
  }
  magic.rank = next;
  return { ok: true, message: "Passed the " + next + " examination." };
}
