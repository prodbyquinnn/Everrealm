// Existing Owner commands only. No new rewards.

const COMMANDS = {
  grant_gold: ["grant_gold", "gold", "grant gold", "grant 10,000 gold"],
  all_traits: ["all_traits", "traits", "unlock all traits"],
  max_skills: ["max_skills", "skills", "max all skills"],
  restore_stats: ["restore_stats", "restore", "restore stats", "restore health, energy & mana"],
  max_magic: ["max_magic", "magic", "max magic", "max magic progression"]
};

const TRAITS = ["Brilliant", "Lucky", "Charismatic", "Resilient", "Quick Learner", "Determined", "Curious", "Kind", "Witty", "Gentle", "Loyal", "Reliable", "Fearless", "Magically Gifted", "Sword Prodigy", "Business Savvy", "Natural Leader", "Silver Tongue", "Disciplined", "Resourceful"];
const SKILL_KEYS = ["knowledge", "magic", "swordsmanship", "business", "craft", "exploration", "social", "fitness"];

export function parseOwnerCode(raw) {
  const code = String(raw || "").trim().toLowerCase();
  if (!code) return { ok: false, message: "Enter an owner code." };
  for (const [action, aliases] of Object.entries(COMMANDS)) {
    if (aliases.includes(code)) return { ok: true, action };
  }
  return { ok: false, message: "Unknown owner code." };
}

export function applyOwnerCode(state, action) {
  if (!state?.player) return { ok: false, message: "No active life to update." };
  const next = structuredClone(state);
  const player = next.player;
  if (action === "grant_gold") {
    player.money = (player.money || 0) + 5000000;
  } else if (action === "all_traits") {
    player.traits = [...TRAITS];
  } else if (action === "max_skills") {
    player.skills = player.skills || {};
    for (const key of new Set([...Object.keys(player.skills), ...SKILL_KEYS])) player.skills[key] = 100;
  } else if (action === "restore_stats") {
    player.health = 100;
    player.energy = 100;
    player.mood = 100;
    player.focus = 100;
    if (player.magicState) player.magicState.mana = player.magicState.manaCapacity || 210;
  } else if (action === "max_magic") {
    player.skills = player.skills || {};
    player.skills.magic = 100;
    if (player.magicState) player.magicState.rank = "SS";
    player.magic = "SS";
  } else {
    return { ok: false, message: "Unknown owner code." };
  }
  return { ok: true, state: next, message: "Owner code applied: " + action };
}
