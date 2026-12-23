// Flexible multi-path livelihood. No permanent class lock. Monthly outcomes require actual activity.

export const LIVELIHOOD_PATHS = [
  "employment", "education", "business", "crafting", "magic",
  "swordsmanship", "exploration", "property", "social", "political"
];

export function createLivelihoodState() {
  return { version: 1, activePaths: [], history: [], lastUpdatedDay: 0 };
}

export function ensureLivelihoodState(player) {
  if (!player.livelihood || player.livelihood.version !== 1) {
    player.livelihood = createLivelihoodState();
  }
  return player.livelihood;
}

export function pursuePath(player, path, day) {
  ensureLivelihoodState(player);
  if (!LIVELIHOOD_PATHS.includes(path)) return { ok: false, message: "Unknown livelihood path." };
  if (player.livelihood.activePaths.includes(path)) return { ok: true, message: "Already pursuing " + path + "." };
  player.livelihood.activePaths.push(path);
  player.livelihood.history.push({ day, path, action: "pursue" });
  player.livelihood.lastUpdatedDay = day;
  return { ok: true, message: "You begin pursuing " + path + ". Other compatible paths remain open." };
}

export function setAsidePath(player, path, day) {
  ensureLivelihoodState(player);
  player.livelihood.activePaths = player.livelihood.activePaths.filter(p => p !== path);
  player.livelihood.history.push({ day, path, action: "set-aside" });
  player.livelihood.lastUpdatedDay = day;
  return { ok: true, message: "You set " + path + " aside. Nothing is permanently locked." };
}

export function settleLivelihoodMonth(player) {
  ensureLivelihoodState(player);
  const notes = [];
  for (const path of player.livelihood.activePaths) {
    if (path === "employment" && player.job) {
      player.experience = (player.experience || 0) + 1;
      notes.push("employment continued");
    } else if (path === "education" && player.courses?.length) {
      player.skills.knowledge = (player.skills.knowledge || 0) + 1;
      notes.push("education advanced");
    } else if (path === "business" && player.businesses?.length) {
      player.skills.business = (player.skills.business || 0) + 1;
      notes.push("business management improved");
    } else if (path === "magic" && player.magicState?.knownSpells?.length) {
      player.magicState.control = Math.min(100, (player.magicState.control || 0) + 1);
      notes.push("magic control improved");
    } else if (path === "swordsmanship" && (player.skills.swordsmanship || 0) > 0) {
      player.skills.swordsmanship += 1;
      notes.push("swordsmanship improved");
    } else if (path === "property" && player.properties?.length) {
      player.skills.social = (player.skills.social || 0) + 1;
      notes.push("property standing improved");
    }
  }
  return { notes };
}
