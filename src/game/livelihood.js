// Flexible multi-path livelihood. No permanent class lock.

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
